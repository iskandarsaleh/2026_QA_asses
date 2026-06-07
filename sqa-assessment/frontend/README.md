# SQA Assessment Frontend

Modern React + TypeScript frontend for the QA Assessment Tool with Tailwind CSS styling.

## 🚀 Features

- **Dashboard**: Real-time overview of team assessments and analytics
- **QA Engineers Management**: View and manage QA team members with performance metrics
- **Assessment Management**: Create, view, and filter assessments
- **Advanced Analytics**: Individual engineer performance trends and team summaries
- **Responsive Design**: Mobile-friendly UI with Tailwind CSS
- **Type-Safe**: Full TypeScript support with strict type checking
- **Fast Development**: Vite-powered development with hot module replacement

## 📋 Technology Stack

- **React 18.2+**: UI framework
- **TypeScript 5.3+**: Type safety
- **Vite 5.0+**: Build tool and dev server
- **Tailwind CSS 3.3+**: Utility-first CSS
- **Axios**: HTTP client for API calls
- **React Router DOM 6.18+**: Client-side routing

## 📁 Project Structure

```
sqa-assessment/frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Common.tsx       # Button, Card, Alert components
│   │   ├── QAList.tsx       # QA engineers list component
│   │   ├── AssessmentForm.tsx # Assessment creation form
│   │   ├── AssessmentList.tsx # Assessment listing
│   │   ├── AnalyticsSummary.tsx # Analytics display
│   │   └── Layout.tsx       # Navigation & footer
│   ├── pages/               # Page components
│   │   ├── Dashboard.tsx    # Home dashboard
│   │   ├── EngineersPage.tsx # QA engineers page
│   │   ├── AssessmentsPage.tsx # Assessments list page
│   │   ├── CreateAssessmentPage.tsx # Create assessment page
│   │   └── AnalyticsPage.tsx # Analytics page
│   ├── services/            # API integration
│   │   ├── api.ts           # Axios client config
│   │   └── index.ts         # Service functions
│   ├── types/               # TypeScript types
│   │   └── index.ts         # Type definitions
│   ├── hooks/               # Custom React hooks
│   │   └── useAsync.ts      # Async data fetching hook
│   ├── styles/              # Global styles
│   │   └── index.css        # Tailwind imports & custom styles
│   ├── App.tsx              # Main app component
│   └── main.tsx             # Entry point
├── index.html               # HTML template
├── vite.config.ts           # Vite configuration
├── tsconfig.json            # TypeScript config
├── tailwind.config.ts       # Tailwind config
├── postcss.config.js        # PostCSS config
├── package.json             # Dependencies
├── Dockerfile               # Container build
└── .env.example             # Environment variables template
```

## 🛠️ Development Setup

### Prerequisites
- Node.js 18+ and npm 9+

### Local Development

```bash
# Install dependencies
cd sqa-assessment/frontend
npm install

# Start dev server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

### Environment Variables

Create a `.env.local` file based on `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## 🐳 Docker Deployment

### Build and Run with Docker Compose

From the project root:

```bash
# Build all services (including frontend)
docker compose up -d --build

# Access the frontend
# http://localhost:3000
```

### Individual Docker Build

```bash
cd sqa-assessment/frontend

# Build image
docker build -t sqa-frontend:latest .

# Run container
docker run -d -p 3000:3000 \
  -e VITE_API_BASE_URL=http://localhost:5000/api \
  --name sqa-frontend \
  sqa-frontend:latest
```

## 📦 Available Scripts

```bash
npm run dev            # Start development server
npm run build          # Build for production
npm run preview        # Preview production build
npm run lint           # Run ESLint
```

## 🎨 Components Overview

### Common Components
- **LoadingSpinner**: Animated loading indicator
- **ErrorAlert**: Error message display
- **SuccessAlert**: Success message display
- **Button**: Styled button with variants
- **Card**: Reusable card container

### Page Components

#### Dashboard
- Overview of all metrics
- Quick stats cards
- Team performance distribution

#### QA Engineers
- List all QA engineers with search and sorting
- View individual engineer details
- See assessment history per engineer

#### Assessments
- View all assessments with filtering options
- Filter by QA Engineer ID and Period
- Visual performance indicators

#### Create Assessment
- Form with all 12 quality metrics
- Range sliders for easy metric adjustment
- Reviewer and comment fields
- Success/error feedback

#### Analytics
- Team-wide performance summary
- Performance distribution breakdown
- Individual engineer trends
- Historical performance tracking

## 🔄 API Integration

The frontend communicates with the backend API at `/api` endpoint.

### Key Services

```typescript
// Get all QA engineers
qaService.getAll()

// Get engineer by ID
qaService.getById(id)

// Get all assessments
assessmentService.getAll(qaId?, period?)

// Create assessment
assessmentService.create(data)

// Get analytics summary
analyticsService.getSummary()

// Get engineer analytics
analyticsService.getQAAnalytics(qaId)
```

## 🎯 Pages and Routes

| Route | Component | Description |
|-------|-----------|-------------|
| `/` (dashboard) | Dashboard | Overview and key metrics |
| `/engineers` | EngineersPage | QA team members |
| `/assessments` | AssessmentsPage | View assessments |
| `/create-assessment` | CreateAssessmentPage | Create new assessment |
| `/analytics` | AnalyticsPage | Performance analytics |

## 🧪 Testing

```bash
# Future: Run unit tests
npm run test

# Future: Run e2e tests
npm run test:e2e
```

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📱 Responsive Design

- Mobile-first design approach
- Breakpoints:
  - `sm`: 640px
  - `md`: 768px
  - `lg`: 1024px
  - `xl`: 1280px

## ♿ Accessibility

- Semantic HTML structure
- ARIA labels where appropriate
- Keyboard navigation support
- Color contrast compliance

## 🔒 Security

- Input validation on all forms
- CORS-enabled API communication
- No sensitive data stored in localStorage
- Content Security Policy ready

## 📊 Performance

- Code splitting with Vite
- Lazy loading for routes
- Optimized bundle size (<100KB gzipped)
- CSS minimization
- Image optimization

## 🐛 Troubleshooting

### Port 3000 already in use
```bash
# Kill process using port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
npm run dev -- --port 3001
```

### API Connection Issues
- Verify backend is running on port 5000
- Check `VITE_API_BASE_URL` environment variable
- Ensure CORS is enabled on backend

### Build Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear vite cache
rm -rf dist .vite
npm run build
```

## 📚 Additional Resources

- [Vite Documentation](https://vitejs.dev)
- [React Documentation](https://react.dev)
- [TypeScript Documentation](https://www.typescriptlang.org)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- [Axios Documentation](https://axios-http.com)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run linter: `npm run lint`
4. Submit a pull request

## 📄 License

MIT

## 👥 Support

For issues and questions, please refer to the main project README.

---

**Version**: 1.1.0  
**Last Updated**: 2025-12-16
