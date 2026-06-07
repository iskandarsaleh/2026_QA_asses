import { useEffect, useState } from 'react'
import { Header } from '@/components/Common'
import { AssessmentList } from '@/components/AssessmentList'
import { assessmentService } from '@/services'
import { Assessment } from '@/types'

export const AssessmentsPage = () => {
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterQAId, setFilterQAId] = useState<string>('')
  const [filterPeriod, setFilterPeriod] = useState<string>('')

  const loadAssessments = async () => {
    try {
      setLoading(true)
      const qaId = filterQAId ? parseInt(filterQAId) : undefined
      const res = await assessmentService.getAll(qaId, filterPeriod || undefined)
      setAssessments(res.data.data)
      setError(null)
    } catch (err) {
      setError('Failed to load assessments')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAssessments()
  }, [filterQAId, filterPeriod])

  return (
    <div>
      <Header title="Assessments" subtitle="View all QA assessments" />

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Filters</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">QA Engineer ID</label>
            <input
              type="number"
              value={filterQAId}
              onChange={(e) => setFilterQAId(e.target.value)}
              placeholder="Leave empty to see all"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Period (YYYY-MM)</label>
            <input
              type="month"
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <AssessmentList assessments={assessments} loading={loading} />
    </div>
  )
}
