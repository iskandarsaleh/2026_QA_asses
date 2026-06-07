# SQA Assessment Tool - Complete Documentation

## 📖 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Setup & Installation](#setup--installation)
4. [API Documentation](#api-documentation)
5. [Development Guide](#development-guide)
6. [Deployment](#deployment)
7. [Troubleshooting](#troubleshooting)

---

## Project Overview

**SQA Assessment Tool** is a comprehensive QA Engineer Performance Assessment system designed to:

- Track and evaluate QA engineer performance metrics
- Calculate automated assessment scores using weighted formulas
- Provide detailed analytics and recommendations
- Generate performance reports and trends
- Support bulk assessments across teams

### Key Objectives

1. **Standardize Assessment** - Consistent evaluation criteria across the organization
2. **Data-Driven Insights** - Analytics and trends to identify strengths and improvement areas
3. **Performance Tracking** - Historical data to measure growth over time
4. **Actionable Recommendations** - Automated suggestions for professional development

---

## Architecture

### Technology Stack

**Backend**
- Language: TypeScript
- Framework: Express.js
- Database: PostgreSQL
- Package Manager: npm
- Runtime: Node.js 18+

**Development Tools**
- Build: TypeScript Compiler
- Testing: Jest
- Linting: ESLint
- Development Server: ts-node-dev
- Containerization: Docker & Docker Compose

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      Client Applications                     │
│              (Web Browser, Mobile App, etc.)                 │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTP/HTTPS
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                    Express.js Server                         │
├─────────────────────────────────────────────────────────────┤
│  Routes → Controllers → Services → Database Layer           │
│  ├── Assessment Routes (assessments.ts)                      │
│  ├── Validation Middleware (validation.ts)                   │
│  ├── Error Handling (errors.ts)                              │
│  ├── Logging (logger.ts)                                     │
│  └── Assessment Calculator (assessment.ts)                   │
└────────────────────────┬────────────────────────────────────┘
                         │ TCP/IP Port 5432
                         ↓
┌─────────────────────────────────────────────────────────────┐
│              PostgreSQL Database                             │
├─────────────────────────────────────────────────────────────┤
│  ├── qa_engineers (QA Engineer Records)                     │
│  ├── assessments (Assessment Records)                       │
│  ├── Indexes (Performance Optimization)                     │
│  └── Views (Analytics Queries)                              │
└─────────────────────────────────────────────────────────────┘
```

### Project Structure

```
sqa-assessment/
├── backend/
│   ├── src/
│   │   ├── types/
│   │   │   └── index.ts              # TypeScript interfaces & enums
│   │   ├── utils/
│   │   │   ├── database.ts           # Database connection & queries
│   │   │   ├── assessment.ts         # Scoring & analytics logic
│   │   │   ├── validation.ts         # Input validation rules
│   │   │   ├── logger.ts             # Structured logging
│   │   │   └── errors.ts             # Custom exceptions & middleware
│   │   ├── routes/
│   │   │   └── assessments.ts        # REST API endpoints
│   │   └── server.ts                 # Express app initialization
│   ├── dist/                          # Compiled JavaScript
│   ├── package.json                   # Dependencies & scripts
│   ├── tsconfig.json                  # TypeScript configuration
│   ├── .eslintrc.json                 # ESLint rules
│   ├── jest.config.json               # Test configuration
│   ├── Dockerfile                     # Docker build instructions
│   ├── .env.example                   # Environment template
│   ├── .gitignore                     # Git ignore rules
│   └── README.md                      # Backend documentation
├── docker-compose.yml                 # Multi-container setup
├── init.sql                           # Database schema & seed data
└── project_structure.txt              # Project overview
```

---

## Setup & Installation

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **PostgreSQL** >= 12.0
- **Docker** & **Docker Compose** (optional, for containerized setup)

### Option 1: Local Development Setup

#### Step 1: Clone & Navigate
```bash
cd sqa-assessment/backend
```

#### Step 2: Install Dependencies
```bash
npm install
```

#### Step 3: Configure Environment
```bash
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sqa_assessment
DB_USER=postgres
DB_PASSWORD=your_password
```

#### Step 4: Setup Database

Create the database and tables:
```bash
psql -U postgres -f ../init.sql
```

Or if using a hosted PostgreSQL, connect and run the SQL script manually.

#### Step 5: Build & Run
```bash
npm run build    # Compile TypeScript
npm run dev      # Start development server with hot-reload
```

The API will be available at `http://localhost:5000`

### Option 2: Docker Compose Setup (Recommended)

```bash
# From project root directory
docker-compose up -d

# Check services
docker-compose ps

# View logs
docker-compose logs -f backend
```

Services will be available at:
- Backend API: `http://localhost:5000`
- PostgreSQL: `localhost:5432`

### Option 3: Production Deployment

```bash
npm run build
npm start
```

---

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Response Format

All responses follow this structure:
```json
{
  "success": true|false,
  "data": { /* response data */ },
  "error": "error message if applicable",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Authentication

Currently, no authentication is required. Future versions will support JWT.

### Endpoints

#### 1. Health Check
```
GET /health

Response (200):
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "database": "connected",
  "version": "1.0.0"
}
```

#### 2. Get All QA Engineers
```
GET /qa

Response (200):
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Rajesh Kumar",
      "email": "rajesh@example.com",
      "designation": "Senior QA Engineer",
      "join_date": "2022-01-15"
    }
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### 3. Get QA Engineer by ID
```
GET /qa/:id

Response (200): Single QA engineer object
Response (404): Not found error
```

#### 4. Create Assessment
```
POST /assessments

Request Body:
{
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
  "reliability": 95,
  "reviewer": "John Manager",
  "comments": "Excellent quarter"
}

Response (201):
{
  "success": true,
  "data": {
    "assessment": { /* full assessment record */ },
    "recommendations": [
      "Continue excellent work..."
    ],
    "breakdown": {
      "technical": 55.2,
      "process": 24.5,
      "softSkills": 14.1,
      "overall": 93.8
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}

Error (400): Validation errors returned in 'details' field
```

#### 5. Get All Assessments
```
GET /assessments?qa_id=1&period=2024-01

Query Parameters:
  - qa_id (optional): Filter by QA engineer
  - period (optional): Filter by period (YYYY-MM)

Response (200): Array of assessments
```

#### 6. Get Assessment by ID
```
GET /assessments/:id

Response (200): Single assessment
Response (404): Not found
```

#### 7. Analytics Summary
```
GET /analytics/summary

Response (200):
{
  "success": true,
  "data": {
    "totalAssessments": 25,
    "averageScore": 82.5,
    "performanceDistribution": {
      "Top Performer": 10,
      "Meets Expectation": 12,
      "Needs Improvement": 3
    },
    "minScore": 65,
    "maxScore": 95
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### 8. QA Engineer Analytics
```
GET /analytics/qa/:id

Response (200):
{
  "success": true,
  "data": {
    "qaId": 1,
    "totalAssessments": 4,
    "averageScore": 85.25,
    "latestScore": 87.5,
    "trend": [
      {"period": "2024-01", "score": 87.5},
      {"period": "2023-12", "score": 84.2},
      {"period": "2023-11", "score": 83.8},
      {"period": "2023-10", "score": 82.5}
    ]
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Handling

#### Validation Errors (400)
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    "qa_id is required",
    "period must be in YYYY-MM format",
    "test_coverage must be between 0 and 100"
  ],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### Not Found (404)
```json
{
  "success": false,
  "error": "Assessment not found",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

#### Server Error (500)
```json
{
  "success": false,
  "error": "Internal server error",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## Development Guide

### Running in Development Mode

```bash
npm run dev
```

Features:
- Automatic restart on file changes
- Source maps for debugging
- Detailed logging

### Building for Production

```bash
npm run build
```

Outputs compiled JavaScript to `dist/` directory.

### Code Quality

#### Linting
```bash
npm run lint
```

#### Testing
```bash
npm test              # Run tests once
npm run test:watch    # Watch mode for development
```

### Code Style

- **Indentation**: 2 spaces
- **Quotes**: Single quotes (')
- **Semicolons**: Always
- **Line Length**: 100 characters (soft)

### Adding New Endpoints

1. **Create route handler** in `src/routes/assessments.ts`
2. **Add validation** using middleware from `utils/validation.ts`
3. **Implement business logic** using services from `utils/`
4. **Use database service** from `utils/database.ts`
5. **Return standardized response** using `ApiResponse` type

Example:
```typescript
router.get('/new-endpoint', asyncHandler(async (req, res) => {
  logger.info('Getting data');
  const data = await database.getAll();
  res.json({
    success: true,
    data,
    timestamp: new Date().toISOString()
  });
}));
```

---

## Deployment

### Docker Deployment

#### Build Image
```bash
docker build -t sqa-backend:latest ./sqa-assessment/backend
```

#### Run Container
```bash
docker run -d \
  --name sqa-backend \
  -p 5000:5000 \
  --env-file .env \
  sqa-backend:latest
```

### Docker Compose

```bash
docker-compose up -d
```

### Environment Configuration

Create `.env` file before running:
```
NODE_ENV=production
PORT=5000
DB_HOST=postgres-host
DB_PORT=5432
DB_NAME=sqa_assessment
DB_USER=postgres
DB_PASSWORD=secure-password
CORS_ORIGIN=https://frontend-domain.com
LOG_LEVEL=INFO
```

### Health Checks

The Dockerfile includes a health check:
```bash
docker ps  # Check health status
docker inspect sqa-backend  # Detailed health info
```

### Monitoring

View logs:
```bash
docker logs sqa-backend -f
```

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed

**Error**: `connect ECONNREFUSED 127.0.0.1:5432`

**Solution**:
- Ensure PostgreSQL is running
- Check DB credentials in `.env`
- Verify database exists: `psql -l`

#### 2. Port Already in Use

**Error**: `EADDRINUSE: address already in use :::5000`

**Solution**:
```bash
# Find process using port
lsof -i :5000

# Kill process (macOS/Linux)
kill -9 <PID>

# Or change PORT in .env
```

#### 3. TypeScript Compilation Errors

**Solution**:
```bash
npm run build          # Try building
npm install           # Update dependencies
npm update            # Update to latest versions
```

#### 4. Docker Issues

```bash
# View logs
docker logs sqa-backend

# Rebuild image
docker-compose down
docker-compose build --no-cache
docker-compose up

# Clean up
docker system prune
```

### Debug Mode

Set `LOG_LEVEL=DEBUG` in `.env`:
```
LOG_LEVEL=DEBUG
```

---

## Performance Tips

1. **Use Database Indexes**: Pre-built on qa_id, period, category
2. **Pagination**: Implement for large assessment lists (future)
3. **Caching**: Consider Redis for analytics queries (future)
4. **Connection Pooling**: Already implemented in pg Pool

---

## Security Considerations

- ✅ Input validation for all metrics
- ✅ Prepared statements (prevents SQL injection)
- ✅ CORS protection
- ✅ Error message sanitization
- ✅ Non-root Docker user
- ⏳ JWT authentication (future)
- ⏳ Role-based access control (future)

---

## Support & Contributing

For issues, questions, or contributions:
1. Check existing documentation
2. Review error messages and logs
3. Contact QA Tools Team

**Version**: 1.1.0  
**Last Updated**: December 2024
