# SQA Assessment Backend API

A comprehensive TypeScript/Express.js backend API for managing QA engineer assessments with advanced scoring, analytics, and performance tracking.

## 📋 Features

- ✅ **RESTful API** - Well-structured endpoints for assessment management
- ✅ **Type Safety** - Full TypeScript support with strict type checking
- ✅ **Assessment Scoring** - Automated scoring algorithm based on multiple metrics
- ✅ **Performance Analytics** - Summary statistics and QA engineer performance tracking
- ✅ **Input Validation** - Comprehensive validation for all metrics (0-100 range)
- ✅ **Error Handling** - Centralized error handling with custom exception classes
- ✅ **Logging** - Structured logging with configurable log levels
- ✅ **Database Service** - Abstract database layer for PostgreSQL operations
- ✅ **Health Checks** - API health endpoint with database connectivity status

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.0.0
- npm >= 9.0.0
- PostgreSQL >= 12.0

### Installation

1. **Navigate to backend directory**
```bash
cd sqa-assessment/backend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your database credentials
```

4. **Build TypeScript**
```bash
npm run build
```

5. **Start the server**
```bash
npm run dev    # Development with auto-reload
npm start      # Production
```

The server will start on `http://localhost:5000`

## 📚 API Endpoints

### Health Check
```
GET /api/health
```
Returns API health status and database connectivity.

### QA Engineers

#### Get All QA Engineers
```
GET /api/qa
```

#### Get QA Engineer by ID
```
GET /api/qa/:id
```

### Assessments

#### Get All Assessments
```
GET /api/assessments?qa_id=1&period=2024-01
```
Query parameters (optional):
- `qa_id` - Filter by QA engineer ID
- `period` - Filter by period (YYYY-MM format)

#### Get Assessment by ID
```
GET /api/assessments/:id
```

#### Create New Assessment
```
POST /api/assessments
Content-Type: application/json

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
  "comments": "Excellent quarter with strong technical skills"
}
```

**Response (201 Created)**
```json
{
  "success": true,
  "data": {
    "assessment": { /* assessment details */ },
    "recommendations": [ /* improvement areas */ ],
    "breakdown": {
      "technical": 55.2,
      "process": 24.5,
      "softSkills": 14.1,
      "overall": 93.8
    }
  },
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Analytics

#### Get Overall Analytics Summary
```
GET /api/analytics/summary
```

Returns:
- Total assessments
- Average score across all QA engineers
- Performance distribution (counts by category)
- Min/Max scores

#### Get QA Engineer Analytics
```
GET /api/analytics/qa/:id
```

Returns:
- Total assessments for this engineer
- Average score
- Latest assessment score
- Score trend over time

## 📊 Scoring Algorithm

### Overall Score Calculation

The assessment score is calculated as a weighted combination of three categories:

1. **Technical Skills (60%)**
   - Test Coverage (20%)
   - Automation Coverage (20%)
   - Defect Detection (20%)

2. **Process Adherence (25%)**
   - SOP Compliance (25%)
   - Attendance (25%)
   - Responsiveness (25%)
   - Knowledge Sharing (25%)

3. **Soft Skills (15%)**
   - Collaboration (33%)
   - Initiative (33%)
   - Reliability (34%)

### Performance Categories

- **Top Performer**: Score >= 90
- **Meets Expectation**: Score >= 75 and < 90
- **Needs Improvement**: Score < 75

## 🛠️ Project Structure

```
backend/
├── src/
│   ├── types/
│   │   └── index.ts          # TypeScript interfaces and types
│   ├── utils/
│   │   ├── database.ts       # Database service & queries
│   │   ├── assessment.ts     # Score calculation & analytics
│   │   ├── validation.ts     # Input validation & sanitization
│   │   ├── logger.ts         # Logging utility
│   │   └── errors.ts         # Error handling & custom exceptions
│   ├── routes/
│   │   └── assessments.ts    # API endpoints
│   └── server.ts             # Express app setup
├── dist/                      # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
├── .env.example
└── Dockerfile
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file with the following variables:

```
# Server
NODE_ENV=development
PORT=5000
LOG_LEVEL=INFO

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sqa_assessment
DB_USER=postgres
DB_PASSWORD=postgres

# CORS
CORS_ORIGIN=*

# JWT (for future auth)
JWT_SECRET=your-secret-key
JWT_EXPIRY=24h
```

## 📦 Dependencies

### Production
- **express** - Web framework
- **cors** - CORS middleware
- **pg** - PostgreSQL client
- **jsonwebtoken** - JWT authentication (future use)
- **dotenv** - Environment variables

### Development
- **typescript** - Language
- **ts-node-dev** - Development server with hot reload
- **@types/express**, **@types/node** - Type definitions
- **eslint** - Code linting
- **jest** - Testing framework

## ✅ Validation Rules

All metrics must be numeric values between 0 and 100:

| Metric | Min | Max | Description |
|--------|-----|-----|-------------|
| test_coverage | 0 | 100 | % of code covered by tests |
| automation_coverage | 0 | 100 | % of test cases automated |
| defect_detection | 0 | 100 | Effectiveness in detecting defects |
| defect_leakage | 0 | 100 | % of defects that escaped |
| execution_rate | 0 | 100 | % of planned tests executed |
| sop_compliance | 0 | 100 | Adherence to procedures |
| attendance | 0 | 100 | Attendance percentage |
| responsiveness | 0 | 100 | Response time quality |
| knowledge_sharing | 0 | 100 | Knowledge contribution to team |
| collaboration | 0 | 100 | Team collaboration effectiveness |
| initiative | 0 | 100 | Proactive approach |
| reliability | 0 | 100 | Reliability in work delivery |

## 🧪 Testing

Run tests:
```bash
npm test           # Run once
npm run test:watch # Watch mode
```

## 🐳 Docker

Build and run with Docker:

```bash
docker build -t sqa-backend .
docker run -p 5000:5000 --env-file .env sqa-backend
```

## 📝 Error Handling

The API uses structured error responses:

```json
{
  "success": false,
  "error": "Validation failed",
  "details": ["qa_id is required", "period must be in YYYY-MM format"],
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

### Error Codes
- **400** - Bad Request (validation errors)
- **401** - Unauthorized
- **404** - Not Found
- **500** - Internal Server Error

## 🔐 Security Considerations

- Input validation for all numeric metrics
- Parameterized SQL queries (prepared statements)
- CORS configuration
- Environment variable isolation
- Error message sanitization in production

## 📈 Future Enhancements

- [ ] JWT Authentication
- [ ] Role-based Access Control (RBAC)
- [ ] Assessment history and versioning
- [ ] Export assessments to PDF/Excel
- [ ] Email notifications
- [ ] Batch assessment uploads
- [ ] Advanced analytics & charts
- [ ] API rate limiting
- [ ] Database migrations tool
- [ ] Unit and integration tests

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run tests: `npm test`
4. Run linter: `npm run lint`
5. Commit with clear messages

## 📄 License

MIT

## 👥 Authors

QA Tools Team

---

**Last Updated**: December 2024  
**Version**: 1.1.0
