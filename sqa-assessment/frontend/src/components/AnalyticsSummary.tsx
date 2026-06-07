import { AnalyticsSummary } from '@/types'
import { Card } from '@/components/Common'

interface AnalyticsSummaryProps {
  data: AnalyticsSummary
  loading?: boolean
}

export const AnalyticsSummaryCard = ({ data, loading = false }: AnalyticsSummaryProps) => {
  if (loading) {
    return (
      <Card>
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-8 bg-gray-200 rounded"></div>
        </div>
      </Card>
    )
  }

  return (
    <Card>
      <h3 className="text-xl font-bold mb-6">Team Analytics</h3>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Total Assessments</p>
          <p className="text-3xl font-bold text-blue-600">{data.totalAssessments}</p>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Average Score</p>
          <p className="text-3xl font-bold text-green-600">
            {data.averageScore ? data.averageScore.toFixed(2) : 'N/A'}
          </p>
        </div>

        <div className="bg-orange-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Min Score</p>
          <p className="text-3xl font-bold text-orange-600">
            {typeof data.minScore === 'number' ? data.minScore.toFixed(2) : 'N/A'}
          </p>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Max Score</p>
          <p className="text-3xl font-bold text-purple-600">
            {typeof data.maxScore === 'number' ? data.maxScore.toFixed(2) : 'N/A'}
          </p>
        </div>
      </div>

      <div>
        <h4 className="font-semibold mb-3">Performance Distribution</h4>
        <div className="space-y-2">
          {Object.entries(data.performanceDistribution).map(([category, count]) => (
            <div key={category} className="flex items-center gap-3">
              <span className="text-sm font-medium min-w-32">{category}</span>
              <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all flex items-center justify-center"
                  style={{ width: `${(count / data.totalAssessments) * 100}%` }}
                >
                  <span className="text-white text-xs font-bold">
                    {count > 0 && count}
                  </span>
                </div>
              </div>
              <span className="text-sm font-medium min-w-8 text-right">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
