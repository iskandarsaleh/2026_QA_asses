import { useEffect, useState } from 'react'
import { Header, Card } from '@/components/Common'
import { AnalyticsSummaryCard } from '@/components/AnalyticsSummary'
import { analyticsService, qaService } from '@/services'
import { AnalyticsSummary, QAEngineer } from '@/types'

export const AnalyticsPage = () => {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null)
  const [engineers, setEngineers] = useState<QAEngineer[]>([])
  const [selectedQAId, setSelectedQAId] = useState<number | null>(null)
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
        setError('Failed to load analytics')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  return (
    <div>
      <Header title="Analytics" subtitle="Performance metrics and insights" />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {summary && (
        <AnalyticsSummaryCard data={summary} loading={loading} />
      )}

      <Card className="mt-6">
        <h3 className="text-xl font-bold mb-4">Individual Engineer Performance</h3>

        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">Select QA Engineer</label>
          <select
            value={selectedQAId || ''}
            onChange={(e) => setSelectedQAId(e.target.value ? parseInt(e.target.value) : null)}
            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">-- Choose an engineer --</option>
            {engineers.map(engineer => (
              <option key={engineer.id} value={engineer.id}>
                {engineer.name} ({engineer.designation})
              </option>
            ))}
          </select>
        </div>

        {selectedQAId && <EngineerAnalyticsDetail qaId={selectedQAId} />}
      </Card>
    </div>
  )
}

const EngineerAnalyticsDetail = ({ qaId }: { qaId: number }) => {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true)
        const res = await analyticsService.getQAAnalytics(qaId)
        setData(res.data.data)
        setError(null)
      } catch (err) {
        setError('Failed to load engineer analytics')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadAnalytics()
  }, [qaId])

  if (loading) {
    return (
      <div className="flex justify-center py-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error || !data) {
    return <div className="text-red-600">{error || 'No data available'}</div>
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Total Assessments</p>
          <p className="text-2xl font-bold text-blue-600">{data.totalAssessments}</p>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Average Score</p>
          <p className="text-2xl font-bold text-green-600">
            {data.averageScore ? data.averageScore.toFixed(2) : 'N/A'}
          </p>
        </div>

        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">Latest Score</p>
          <p className="text-2xl font-bold text-purple-600">
            {data.latestScore ? data.latestScore.toFixed(2) : 'N/A'}
          </p>
        </div>
      </div>

      {data.trend && data.trend.length > 0 && (
        <div className="border rounded-lg p-4">
          <h4 className="font-semibold mb-3">Performance Trend</h4>
          <div className="space-y-2">
            {data.trend.map((item: any, idx: number) => (
              <div key={idx} className="flex items-center gap-3">
                <span className="font-medium text-sm min-w-20">{item.period}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-green-400 to-blue-600 transition-all flex items-center justify-center"
                    style={{ width: `${item.score}%` }}
                  >
                    <span className="text-white text-xs font-bold">
                      {typeof item.score === 'number' ? item.score.toFixed(1) : item.score}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
