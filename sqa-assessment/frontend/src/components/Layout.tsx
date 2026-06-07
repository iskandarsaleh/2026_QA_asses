export const Navigation = ({ currentPage, onNavigate }: {
  currentPage: string
  onNavigate: (page: string) => void
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'engineers', label: 'QA Engineers' },
    { id: 'assessments', label: 'Assessments' },
    { id: 'create-assessment', label: 'Create Assessment' },
    { id: 'analytics', label: 'Analytics' }
  ]

  return (
    <nav className="bg-white shadow-md mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-blue-600">SQA Assessment</h1>
          </div>
          <div className="flex items-center space-x-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-4 py-2 rounded transition-colors ${
                  currentPage === item.id
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  )
}

export const Header = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <div className="mb-8">
    <h1 className="text-4xl font-bold text-gray-900">{title}</h1>
    {subtitle && <p className="text-lg text-gray-600 mt-2">{subtitle}</p>}
  </div>
)

export const Footer = () => (
  <footer className="bg-gray-50 border-t border-gray-200 mt-12 py-6">
    <div className="max-w-7xl mx-auto px-4 text-center text-gray-600 text-sm">
      <p>SQA Assessment Tool v1.1.0 © 2025 | All rights reserved</p>
    </div>
  </footer>
)
