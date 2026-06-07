import { useState } from 'react'
import { Navigation, Footer } from '@/components/Layout'
import { Dashboard } from '@/pages/Dashboard'
import { EngineersPage } from '@/pages/EngineersPage'
import { AssessmentsPage } from '@/pages/AssessmentsPage'
import { CreateAssessmentPage } from '@/pages/CreateAssessmentPage'
import { AnalyticsPage } from '@/pages/AnalyticsPage'

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />
      case 'engineers':
        return <EngineersPage />
      case 'assessments':
        return <AssessmentsPage />
      case 'create-assessment':
        return <CreateAssessmentPage />
      case 'analytics':
        return <AnalyticsPage />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderPage()}
      </main>
      <Footer />
    </div>
  )
}

export default App
