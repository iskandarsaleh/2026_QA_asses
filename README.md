# SQA Assessment Tool

A comprehensive **QA Engineer Performance Assessment System** built with TypeScript, Express.js, PostgreSQL, and Docker.

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3%2B-blue)](https://www.typescriptlang.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.18%2B-gray)](https://expressjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-12%2B-blue)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Latest-blue)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

## 🎯 Features

### Core Functionality
- ✅ **Automated Assessment Scoring** - Weighted algorithm based on 12 performance metrics
- ✅ **Performance Analytics** - Team-wide and individual QA engineer insights
- ✅ **Standardized Evaluation** - Consistent criteria across the organization
- ✅ **Recommendations Engine** - Automated suggestions for improvement areas
- ✅ **Trend Analysis** - Historical performance tracking and comparisons
- ✅ **RESTful API** - Clean, well-documented endpoints

### Technical Features
- ✅ **Type-Safe Code** - Full TypeScript with strict type checking
- ✅ **Input Validation** - Comprehensive validation for all metrics
- ✅ **Error Handling** - Centralized error management with meaningful messages
- ✅ **Structured Logging** - Configurable logging with timestamps
- ✅ **Database Optimization** - Indexed queries for fast performance
- ✅ **Docker Ready** - Multi-container setup with Docker Compose
- ✅ **Health Checks** - API and database connectivity monitoring
- ✅ **Development Tools** - Hot-reload, linting, testing setup

## 🚀 Quick Start

### With Docker (Recommended - 2 minutes)
```bash
docker-compose up -d
curl http://localhost:5000/api/health
```

### Local Development (5 minutes)
```bash
cd sqa-assessment/backend
npm install
cp .env.example .env
npm run dev
```

→ See [QUICKSTART.md](QUICKSTART.md) for detailed setup guide

## 📊 Scoring Algorithm

Assessment score is calculated using a weighted formula:

```
Total Score = Technical (60%) + Process (25%) + Soft Skills (15%)

Technical Skills (60%):
  - Test Coverage (20%)
  - Automation Coverage (20%)
  - Defect Detection (20%)

Process Adherence (25%):
  - SOP Compliance (25%)
  - Attendance (25%)
  - Responsiveness (25%)
  - Knowledge Sharing (25%)

Soft Skills (15%):
  - Collaboration (33%)
  - Initiative (33%)
  - Reliability (34%)
```

### Performance Categories
- **Top Performer**: Score ≥ 90
- **Meets Expectation**: Score 75-89
- **Needs Improvement**: Score < 75

## 📚 API Overview

### Health Check
```bash
GET /api/health
```

### QA Engineers
```bash
GET /api/qa              # Get all QA engineers
GET /api/qa/:id          # Get specific QA engineer
```

### Assessments
```bash
POST /api/assessments                  # Create assessment
GET  /api/assessments                  # Get assessments (with filters)
GET  /api/assessments/:id              # Get specific assessment
```

### Analytics
```bash
GET /api/analytics/summary             # Team summary
GET /api/analytics/qa/:id              # Individual QA trends
```

See [Backend README](sqa-assessment/backend/README.md) for detailed API documentation.

## 📁 Project Structure

```
2026_qa_tools/
├── sqa-assessment/
│   └── backend/                    # Node.js/Express API
│       ├── src/
│       │   ├── types/              # TypeScript interfaces
│       │   ├── utils/              # Services & utilities
│       │   ├── routes/             # API endpoints
│       │   └── server.ts           # App initialization
│       ├── package.json
│       ├── tsconfig.json
│       ├── Dockerfile
│       └── .env.example
├── docker-compose.yml              # Multi-container setup
├── init.sql                        # Database schema
├── DOCUMENTATION.md                # Full documentation
├── QUICKSTART.md                   # Quick start guide
├── Makefile                        # Convenience commands
└── README.md                       # This file
```

## 🛠️ Technology Stack

| Layer | Technology |
|-------|------------|
| **Language** | TypeScript 5.3+ |
| **Runtime** | Node.js 18+ |
| **Framework** | Express.js 4.18+ |
| **Database** | PostgreSQL 12+ |
| **Build** | TypeScript Compiler |
| **Testing** | Jest |
| **Linting** | ESLint + TypeScript-ESLint |
| **Containerization** | Docker & Docker Compose |
| **Development** | ts-node-dev |

## 📦 Installation

### Prerequisites
- Docker & Docker Compose (recommended)
- OR Node.js 18+ and PostgreSQL 12+

### Option 1: Docker Compose (Recommended)
```bash
docker-compose up -d
```

### Option 2: Local Installation
```bash
# Install dependencies
cd sqa-assessment/backend
npm install

# Setup environment
cp .env.example .env
# Edit .env with your database credentials

# Initialize database
psql -U postgres -f ../../init.sql

# Start development server
npm run dev
```

## 🎮 Usage Examples

### Create Assessment
```bash
curl -X POST http://localhost:5000/api/assessments \
  -H "Content-Type: application/json" \
  -d '{
    "qa_id": 1,
    "period": "2024-01",
    "test_coverage": 85,
    "automation_coverage": 78,
    "defect_detection": 92,
    "defect_leakage": 5,
    "execution_rate": 95,
    "sop_compliance": 88,
    "attendance": 100,
    "responsiveness": 90,
    "knowledge_sharing": 85,
    "collaboration": 88,
    "initiative": 82,
    "reliability": 95
  }'
```

### View Team Analytics
```bash
curl http://localhost:5000/api/analytics/summary | jq
```

### View QA Engineer Trend
```bash
curl http://localhost:5000/api/analytics/qa/1 | jq
```

## 🧰 Commands

### Using Makefile (Recommended)
```bash
make help              # Show all available commands
make docker-up         # Start Docker services
make dev               # Run development server
make build             # Build for production
make lint              # Check code quality
make test              # Run tests
make clean             # Clean build artifacts
```

### Direct npm Commands
```bash
cd sqa-assessment/backend
npm run dev            # Development with hot-reload
npm run build          # Compile TypeScript
npm start              # Production server
npm run lint           # Code quality check
npm test               # Run tests
npm run test:watch     # Tests in watch mode
```

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down

# Rebuild images
docker-compose build --no-cache

# Check service status
docker-compose ps
```

## 🔐 Security

- ✅ Input validation for all metrics
- ✅ Parameterized SQL queries (prevent injection)
- ✅ CORS protection
- ✅ Environment variable isolation
- ✅ Non-root Docker user
- ⏳ JWT authentication (planned)
- ⏳ Role-based access control (planned)

## 📈 Performance Metrics

The system is optimized for:
- **Fast queries**: Database indexes on frequently accessed columns
- **Connection pooling**: Efficient PostgreSQL connections
- **Type safety**: Compile-time error detection
- **Caching ready**: Architecture supports Redis integration

## 📖 Documentation

- **[QUICKSTART.md](QUICKSTART.md)** - Get up and running in 5 minutes
- **[DOCUMENTATION.md](DOCUMENTATION.md)** - Complete reference documentation
- **[sqa-assessment/backend/README.md](sqa-assessment/backend/README.md)** - Backend API docs

## 🧪 Testing

```bash
npm test              # Run test suite
npm run test:watch    # Watch mode during development
```

## 🚀 Deployment

### Docker Production
```bash
docker build -t sqa-backend ./sqa-assessment/backend
docker run -d -p 5000:5000 --env-file .env sqa-backend
```

### Docker Compose Production
```bash
docker-compose -f docker-compose.yml up -d
```

## 🤝 Contributing

1. Clone the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript strict mode
- Run linter before committing: `npm run lint`
- Add tests for new features
- Update documentation as needed

## 🐛 Troubleshooting

### Docker Issues
```bash
docker-compose logs backend    # View logs
docker-compose restart         # Restart services
docker system prune            # Clean up unused resources
```

### Connection Issues
```bash
curl http://localhost:5000/api/health    # Check API status
```

### Build Issues
```bash
npm install                    # Update dependencies
npm run build                  # Try building again
npm cache clean --force        # Clear cache
```

See [DOCUMENTATION.md](DOCUMENTATION.md) for more troubleshooting tips.

## 📊 Sample Data

The system comes with sample data:
- 4 QA Engineers (Rajesh Kumar, Priya Sharma, Amit Patel, Deepika Singh)
- 1 Sample Assessment for January 2024

This allows you to immediately test APIs and view analytics.

## 🎯 Roadmap

- [ ] Web Dashboard (React frontend)
- [ ] JWT Authentication & Authorization
- [ ] Role-Based Access Control (RBAC)
- [ ] Bulk Assessment Import (CSV/Excel)
- [ ] PDF Report Generation
- [ ] Email Notifications
- [ ] Advanced Analytics & Charts
- [ ] API Rate Limiting
- [ ] Database Migrations Tool
- [ ] CI/CD Pipeline

## 📝 Environment Variables

```
NODE_ENV=development              # development | production
PORT=5000                         # API port
LOG_LEVEL=INFO                    # DEBUG | INFO | WARN | ERROR

DB_HOST=localhost                 # Database host
DB_PORT=5432                      # Database port
DB_NAME=sqa_assessment            # Database name
DB_USER=postgres                  # Database user
DB_PASSWORD=postgres              # Database password

CORS_ORIGIN=*                     # CORS allowed origins
```

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Authors

- **QA Tools Team** - Project initiation and design
- **Development Team** - Backend implementation

## 🙏 Acknowledgments

- Express.js community
- PostgreSQL documentation
- Docker best practices
- TypeScript community

## 📞 Support

For issues, questions, or suggestions:
1. Check [DOCUMENTATION.md](DOCUMENTATION.md) for detailed help
2. Review [QUICKSTART.md](QUICKSTART.md) for setup issues
3. Check [sqa-assessment/backend/README.md](sqa-assessment/backend/README.md) for API questions
4. Contact the QA Tools Team

---

**Version**: 1.1.0  
**Last Updated**: December 2024  
**Status**: ✅ Production Ready

**[Get Started Now →](QUICKSTART.md)**
