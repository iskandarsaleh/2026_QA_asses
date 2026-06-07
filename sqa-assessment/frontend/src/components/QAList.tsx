import { useState, useMemo } from 'react'
import { QAEngineer } from '@/types'
import { Button, Card, LoadingSpinner, ErrorAlert } from '@/components/Common'

interface QAListProps {
  engineers: QAEngineer[]
  loading?: boolean
  error?: string
  onSelectEngineer?: (engineer: QAEngineer) => void
}

export const QAList = ({ engineers, loading = false, error, onSelectEngineer }: QAListProps) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'designation'>('name')

  const filteredEngineers = useMemo(() => {
    return engineers
      .filter(e =>
        e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name)
        return a.designation.localeCompare(b.designation)
      })
  }, [engineers, searchTerm, sortBy])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorAlert message={error} />

  return (
    <div className="space-y-4">
      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'name' | 'designation')}
          className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="name">Sort by Name</option>
          <option value="designation">Sort by Designation</option>
        </select>
      </div>

      <div className="grid gap-4">
        {filteredEngineers.map(engineer => (
          <Card key={engineer.id}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-lg font-semibold">{engineer.name}</h3>
                <p className="text-gray-600">{engineer.designation}</p>
                <p className="text-sm text-gray-500">{engineer.email}</p>
                <p className="text-xs text-gray-400 mt-2">
                  Joined: {new Date(engineer.join_date).toLocaleDateString()}
                </p>
              </div>
              {onSelectEngineer && (
                <Button onClick={() => onSelectEngineer(engineer)}>
                  View Details
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>

      {filteredEngineers.length === 0 && (
        <Card>
          <p className="text-center text-gray-500">No QA engineers found</p>
        </Card>
      )}
    </div>
  )
}
