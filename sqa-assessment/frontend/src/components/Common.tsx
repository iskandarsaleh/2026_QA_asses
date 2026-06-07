import '@/styles/index.css'

export const LoadingSpinner = () => (
  <div className="flex justify-center items-center py-8">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
  </div>
)

export const ErrorAlert = ({ message }: { message: string }) => (
  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
    <p className="font-bold">Error</p>
    <p>{message}</p>
  </div>
)

export const SuccessAlert = ({ message }: { message: string }) => (
  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
    <p className="font-bold">Success</p>
    <p>{message}</p>
  </div>
)

export const Button = ({
  children,
  variant = 'primary',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' }) => {
  const baseClass = 'px-4 py-2 rounded font-medium transition-colors'
  const variantClass = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700',
    secondary: 'bg-gray-600 text-white hover:bg-gray-700',
    danger: 'bg-red-600 text-white hover:bg-red-700'
  }[variant]

  return (
    <button className={`${baseClass} ${variantClass}`} {...props}>
      {children}
    </button>
  )
}

export const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white rounded-lg shadow-md p-6 ${className || ''}`}>
    {children}
  </div>
)

export const Header = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <div className="mb-8">
    <h1 className="text-4xl font-bold text-gray-900">{title}</h1>
    {subtitle && <p className="text-lg text-gray-600 mt-2">{subtitle}</p>}
  </div>
)
