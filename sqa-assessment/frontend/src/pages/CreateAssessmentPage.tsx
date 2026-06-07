import { useState } from 'react'
import { Header } from '@/components/Common'
import { AssessmentForm } from '@/components/AssessmentForm'
import { assessmentService } from '@/services'
import { Assessment } from '@/types'

export const CreateAssessmentPage = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (data: Omit<Assessment, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      setLoading(true)
      setError(null)
      await assessmentService.create(data)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError('Failed to create assessment. Please check your inputs.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Header
        title="Create Assessment"
        subtitle="Add a new assessment for a QA engineer"
      />

      <AssessmentForm
        onSubmit={handleSubmit}
        loading={loading}
        error={error || undefined}
        success={success}
        onSuccess={() => {
          setTimeout(() => setSuccess(false), 3000)
        }}
      />

      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-2">Tips for Assessments</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• All metrics should be on a scale of 0-100</li>
          <li>• Test Coverage: Percentage of code covered by tests</li>
          <li>• Automation Coverage: Percentage of tests that are automated</li>
          <li>• Defect Detection: Ability to find defects before production</li>
          <li>• Defect Leakage: Defects found after release (lower is better)</li>
          <li>• Execution Rate: How quickly tests are executed</li>
          <li>• SOP Compliance: Adherence to standard operating procedures</li>
        </ul>
      </div>
    </div>
  )
}
