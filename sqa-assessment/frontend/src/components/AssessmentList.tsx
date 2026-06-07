import { Assessment } from '@/types'
import { Card } from '@/components/Common'

interface AssessmentListProps {
  assessments: Assessment[]
  loading?: boolean
}

const getCategoryColor = (category: string) => {
  switch (category.toLowerCase()) {
    case 'top_performer':
      return 'bg-green-100 text-green-800'
    case 'meets expectation':
      return 'bg-blue-100 text-blue-800'
    case 'needs improvement':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const getScoreColor = (score: number | string) => {
  const numScore = typeof score === 'string' ? parseFloat(score) : score
  if (numScore >= 85) return 'text-green-600'
  if (numScore >= 70) return 'text-blue-600'
  return 'text-red-600'
}

export const AssessmentList = ({ assessments, loading = false }: AssessmentListProps) => {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (assessments.length === 0) {
    return (
      <Card>
        <p className="text-center text-gray-500">No assessments found</p>
      </Card>
    )
  }

  return (
    <div className="grid gap-4">
      {assessments.map(assessment => {
        const score = typeof assessment.score === 'string'
          ? parseFloat(assessment.score)
          : assessment.score

        return (
          <Card key={assessment.id}>
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-gray-500">Period: {assessment.period}</p>
                  <p className="text-sm text-gray-500">Reviewer: {assessment.reviewer}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getCategoryColor(assessment.category)}`}>
                  {assessment.category}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div>
                  <p className="text-xs text-gray-600">Overall Score</p>
                  <p className={`text-3xl font-bold ${getScoreColor(score)}`}>
                    {score.toFixed(2)}
                  </p>
                </div>

                <div className="flex-1 bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      score >= 85 ? 'bg-green-500' : score >= 70 ? 'bg-blue-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(score, 100)}%` }}
                  ></div>
                </div>
              </div>

              {assessment.comments && (
                <p className="text-sm text-gray-600 italic">"{assessment.comments}"</p>
              )}

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="bg-gray-50 p-2 rounded">
                  <p className="text-gray-600">Test Coverage</p>
                  <p className="font-semibold">{assessment.test_coverage}%</p>
                </div>
                <div className="bg-gray-50 p-2 rounded">
                  <p className="text-gray-600">Defect Detection</p>
                  <p className="font-semibold">{assessment.defect_detection}%</p>
                </div>
                <div className="bg-gray-50 p-2 rounded">
                  <p className="text-gray-600">Execution Rate</p>
                  <p className="font-semibold">{assessment.execution_rate}%</p>
                </div>
              </div>

              <p className="text-xs text-gray-400">
                Created: {new Date(assessment.created_at).toLocaleString()}
              </p>
            </div>
          </Card>
        )
      })}
    </div>
  )
}
