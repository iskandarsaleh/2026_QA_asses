# Quick Start Guide

## 🚀 Launch the Application

```bash
cd /Users/sqaSprint/Downloads/2026_qa_tools
docker compose up -d
```

Wait 10-15 seconds for services to fully start, then test:

```bash
curl http://localhost:5000/api/health
```

## 📊 Access the API

**Base URL**: `http://localhost:5000/api`

### Test Endpoints

```bash
# 1. List all QA engineers
curl http://localhost:5000/api/qa | jq

# 2. Get engineer by ID
curl http://localhost:5000/api/qa/1 | jq

# 3. Create new assessment
curl -X POST http://localhost:5000/api/assessments \
  -H "Content-Type: application/json" \
  -d '{
    "qa_id": 1,
    "period": "2024-12",
    "reviewer": "Manager Name",
    "comments": "Assessment feedback",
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
  }' | jq

# 4. List assessments with filters
curl "http://localhost:5000/api/assessments?qa_id=1&period=2024-12" | jq

# 5. Get analytics summary
curl http://localhost:5000/api/analytics/summary | jq

# 6. Get engineer performance trends
curl http://localhost:5000/api/analytics/qa/1 | jq
```

## 🔧 Docker Management

```bash
# View container status
docker compose ps

# View logs
docker compose logs -f backend
docker compose logs -f postgres

# Stop services
docker compose down

# Stop and clean volumes
docker compose down -v

# Restart services
docker compose restart

# Rebuild after code changes
docker compose up -d --build
```

## 📊 Database Access

Connect directly to PostgreSQL:

```bash
docker exec -it sqa-postgres psql -U postgres -d sqa_assessment
```

Useful SQL queries:

```sql
-- List all QA engineers
SELECT * FROM qa_engineers;

-- View assessments
SELECT * FROM assessments;

-- Get engineer performance summary
SELECT 
  e.name,
  COUNT(a.id) as assessment_count,
  ROUND(AVG(a.score)::numeric, 2) as avg_score
FROM qa_engineers e
LEFT JOIN assessments a ON e.id = a.qa_id
GROUP BY e.id, e.name
ORDER BY avg_score DESC;

-- View assessment metrics
SELECT * FROM assessment_metrics_summary;
```

## 🛠️ Development

### Local Development (without Docker)

```bash
cd sqa-assessment/backend

# Install dependencies
npm install

# Start development server with hot reload
npm run dev

# In another terminal, monitor the logs
```

### Build for Production

```bash
cd sqa-assessment/backend
npm run build
npm start
```

### Run Tests

```bash
cd sqa-assessment/backend
npm test
npm run test:watch
```

### Lint Code

```bash
npm run lint
```

## 📝 Configuration

Edit `docker-compose.yml` to change:

- **Backend Port**: Change line `- "5000:5000"` under `backend.ports`
- **Database Port**: Change line `- "5433:5432"` under `postgres.ports`
- **Environment Variables**: Modify `backend.environment` and `postgres.environment` sections

## 🐛 Common Issues

### Port Already in Use
```bash
# Kill process using port 5000
lsof -ti:5000 | xargs kill -9

# Or use a different port in docker-compose.yml
```

### Database Connection Failed
```bash
# Check PostgreSQL is healthy
docker compose logs postgres

# Restart PostgreSQL
docker compose restart postgres
```

### Backend Not Starting
```bash
# Check backend logs
docker compose logs backend

# Rebuild the image
docker compose up -d --build
```

### Reset Everything
```bash
# Complete cleanup
docker compose down -v
docker compose up -d --build
```

## 📚 Files Structure

```
2026_qa_tools/
├── docker-compose.yml              # Service orchestration
├── init.sql                        # Database schema & sample data
├── DEPLOYMENT_SUMMARY.md           # Full deployment guide
├── QUICK_START.md                  # This file
└── sqa-assessment/
    └── backend/
        ├── Dockerfile              # Container build
        ├── package.json            # Dependencies
        ├── tsconfig.json           # TypeScript config
        ├── src/
        │   ├── server.ts           # Express app
        │   ├── types/index.ts      # TypeScript interfaces
        │   ├── routes/             # API endpoints
        │   └── utils/              # Services (database, validation, etc.)
        └── dist/                   # Compiled JavaScript (created by build)
```

## 🔗 Useful Links

- **Health Check**: http://localhost:5000/api/health
- **Base API**: http://localhost:5000/api
- **Database**: PostgreSQL on localhost:5433

## ✅ Checklist

- [ ] Docker and Docker Compose installed
- [ ] Port 5000 is available
- [ ] Port 5433 is available (or change in docker-compose.yml)
- [ ] Clone/download the repository
- [ ] Run `docker compose up -d`
- [ ] Wait 10-15 seconds for startup
- [ ] Test with `curl http://localhost:5000/api/health`
- [ ] Test with `curl http://localhost:5000/api/qa`

## 💡 Tips

- Use `jq` for JSON formatting in curl responses: `curl ... | jq`
- Monitor logs in real-time: `docker compose logs -f backend postgres`
- Use Postman or Insomnia for testing complex API requests
- Database credentials are in docker-compose.yml (change for production)
- All TypeScript code is compiled to `dist/` directory

---

**Happy QA Assessment Testing! 🚀**
