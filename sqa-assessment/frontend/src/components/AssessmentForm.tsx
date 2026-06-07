import { useState } from 'react'
import { Assessment } from '@/types'
import { Button, Card, SuccessAlert } from '@/components/Common'

interface AssessmentFormProps {
  qaId?: number
  onSubmit: (data: Omit<Assessment, 'id' | 'created_at' | 'updated_at'>) => Promise<void>
  loading?: boolean
  error?: string
  success?: boolean
  onSuccess?: () => void
}

const METRICS = [
  'test_coverage',
  'automation_coverage',
  'defect_detection',
  'defect_leakage',
  'execution_rate',
  'sop_compliance',
  'attendance',
  'responsiveness',
  'knowledge_sharing',
  'collaboration',
  'initiative',
  'reliability'
]

export const AssessmentForm = ({
  qaId,
  onSubmit,
  loading = false,
  error,
  success = false,
  onSuccess
}: AssessmentFormProps) => {
  const [formData, setFormData] = useState({
    qa_id: qaId || 1,
    period: new Date().toISOString().slice(0, 7),
    reviewer: '',
    comments: '',
    ...METRICS.reduce((acc, m) => ({ ...acc, [m]: 75 }), {})
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await onSubmit(formData as any)
      setFormData({
        qa_id: qaId || 1,
        period: new Date().toISOString().slice(0, 7),
        reviewer: '',
        comments: '',
        ...METRICS.reduce((acc, m) => ({ ...acc, [m]: 75 }), {})
      })
      onSuccess?.()
    } catch (err) {
      console.error('Form submission error:', err)
    }
  }

  if (success) {
    return <SuccessAlert message="Assessment created successfully!" />
  }

  return (
    <Card>
      <h2 className="text-2xl font-bold mb-6">Create Assessment</h2>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
        <p className="font-bold">Error</p>
        <p>{error}</p>
      </div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">QA Engineer ID</label>
            <input
              type="number"
              value={formData.qa_id}
              onChange={(e) => setFormData({ ...formData, qa_id: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Period (YYYY-MM)</label>
            <input
              type="month"
              value={formData.period}
              onChange={(e) => setFormData({ ...formData, period: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Reviewer</label>
            <input
              type="text"
              value={formData.reviewer}
              onChange={(e) => setFormData({ ...formData, reviewer: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Comments</label>
            <textarea
              value={formData.comments}
              onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={2}
            />
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-4">Quality Metrics (0-100)</h3>
          <div className="grid grid-cols-2 gap-4">
            {METRICS.map(metric => (
              <div key={metric}>
                <label className="block text-sm font-medium mb-2 capitalize">
                  {metric.replace(/_/g, ' ')}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData[metric as keyof typeof formData]}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [metric]: parseInt(e.target.value)
                      })
                    }
                    className="flex-1"
                  />
                  <span className="w-12 text-center font-semibold">
                    {formData[metric as keyof typeof formData]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <Button type="submit" disabled={loading}>
          {loading ? 'Submitting...' : 'Create Assessment'}
        </Button>
      </form>
    </Card>
  )
}
