import { useEffect, useState } from 'react'
import { Header } from '@/components/Common'
import { QAList } from '@/components/QAList'
import { qaService, assessmentService } from '@/services'
import { QAEngineer, Assessment } from '@/types'

export const EngineersPage = () => {
  const [engineers, setEngineers] = useState<QAEngineer[]>([])
  const [selectedEngineer, setSelectedEngineer] = useState<QAEngineer | null>(null)
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadEngineers = async () => {
      try {
        setLoading(true)
        const res = await qaService.getAll()
        setEngineers(res.data.data)
        setError(null)
      } catch (err) {
        setError('Failed to load QA engineers')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadEngineers()
  }, [])

  const handleSelectEngineer = async (engineer: QAEngineer) => {
    try {
      setSelectedEngineer(engineer)
      const res = await assessmentService.getAll(engineer.id)
      setAssessments(res.data.data)
    } catch (err) {
      console.error('Failed to load assessments:', err)
    }
  }

  if (selectedEngineer) {
    return (
      <div>
        <button
          onClick={() => {
            setSelectedEngineer(null)
            setAssessments([])
          }}
          className="mb-4 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded transition"
        >
          ← Back to Engineers
        </button>

        <Header title={selectedEngineer.name} subtitle={selectedEngineer.designation} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
            <dl className="space-y-2">
              <div>
                <dt className="font-medium text-gray-600">Email</dt>
                <dd className="text-gray-800">{selectedEngineer.email}</dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600">Designation</dt>
                <dd className="text-gray-800">{selectedEngineer.designation}</dd>
              </div>
              <div>
                <dt className="font-medium text-gray-600">Join Date</dt>
                <dd className="text-gray-800">
                  {new Date(selectedEngineer.join_date).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Assessment Summary</h3>
            <dl className="space-y-2">
              <div>
                <dt className="font-medium text-gray-600">Total Assessments</dt>
                <dd className="text-2xl font-bold text-blue-600">{assessments.length}</dd>
              </div>
              {assessments.length > 0 && (
                <>
                  <div>
                    <dt className="font-medium text-gray-600">Average Score</dt>
                    <dd className="text-2xl font-bold text-green-600">
                      {(assessments.reduce((sum, a) => {
                        const score = typeof a.score === 'string' ? parseFloat(a.score) : a.score
                        return sum + score
                      }, 0) / assessments.length).toFixed(2)}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium text-gray-600">Latest Assessment</dt>
                    <dd className="text-gray-800">
                      {assessments[0]?.period} ({assessments[0]?.category})
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </div>
        </div>

        {assessments.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Assessments</h3>
            <div className="space-y-3">
              {assessments.map(assessment => (
                <div key={assessment.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-medium">Period: {assessment.period}</p>
                      <p className="text-sm text-gray-600">Reviewer: {assessment.reviewer}</p>
                    </div>
                    <span className={`px-3 py-1 rounded text-sm font-semibold ${
                      assessment.category === 'TOP_PERFORMER' ? 'bg-green-100 text-green-800' :
                      assessment.category === 'Meets Expectation' ? 'bg-blue-100 text-blue-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {assessment.category}
                    </span>
                  </div>
                  <div className="mt-2">
                    <p className="text-sm text-gray-600">Score: {assessment.score}</p>
                    {assessment.comments && (
                      <p className="text-sm text-gray-600 italic mt-1">"{assessment.comments}"</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <Header title="QA Engineers" subtitle="View and manage QA team members" />
      <QAList
        engineers={engineers}
        loading={loading}
        error={error || undefined}
        onSelectEngineer={handleSelectEngineer}
      />
    </div>
  )
}
