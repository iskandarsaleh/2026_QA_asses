import { useEffect, useState } from 'react'
import { Header, Card } from '@/components/Common'
import { analyticsService, qaService } from '@/services'
import { AnalyticsSummary, QAEngineer } from '@/types'

export const Dashboard = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null)
  const [engineers, setEngineers] = useState<QAEngineer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [summaryRes, engineersRes] = await Promise.all([
          analyticsService.getSummary(),
          qaService.getAll()
        ])
        setSummary(summaryRes.data.data)
        setEngineers(engineersRes.data.data)
        setError(null)
      } catch (err) {
        setError('Failed to load dashboard data')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div>
      <Header
        title="Dashboard"
        subtitle="QA Assessment Overview"
      />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <div className="text-center">
            <p className="text-gray-600 text-sm">Total QA Engineers</p>
            <p className="text-5xl font-bold text-blue-600 mt-2">{engineers.length}</p>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <p className="text-gray-600 text-sm">Total Assessments</p>
            <p className="text-5xl font-bold text-green-600 mt-2">
              {summary?.totalAssessments || 0}
            </p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="text-center">
            <p className="text-gray-600 text-sm">Average Score</p>
            <p className="text-4xl font-bold text-purple-600 mt-2">
              {summary?.averageScore ? summary.averageScore.toFixed(2) : 'N/A'}
            </p>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <p className="text-gray-600 text-sm">Highest Score</p>
            <p className="text-4xl font-bold text-green-600 mt-2">
              {summary?.maxScore ? summary.maxScore.toFixed(2) : 'N/A'}
            </p>
          </div>
        </Card>

        <Card>
          <div className="text-center">
            <p className="text-gray-600 text-sm">Lowest Score</p>
            <p className="text-4xl font-bold text-red-600 mt-2">
              {summary?.minScore ? summary.minScore.toFixed(2) : 'N/A'}
            </p>
          </div>
        </Card>
      </div>

      {summary && (
        <Card className="mt-6">
          <h3 className="text-lg font-semibold mb-4">Performance Distribution</h3>
          <div className="space-y-3">
            {Object.entries(summary.performanceDistribution).map(([category, count]) => (
              <div key={category} className="flex items-center gap-4">
                <span className="font-medium text-sm min-w-32">{category}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-8 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center transition-all"
                    style={{ width: `${(count / (summary.totalAssessments || 1)) * 100}%` }}
                  >
                    {count > 0 && (
                      <span className="text-white text-xs font-bold">{count}</span>
                    )}
                  </div>
                </div>
                <span className="font-semibold text-sm min-w-8">{count}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
