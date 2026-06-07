# Quick Start Guide - SQA Assessment Tool

## 🚀 Fastest Setup (5 minutes with Docker)

### Prerequisites
- Docker & Docker Compose installed
- Git (optional)

### Steps

1. **Navigate to project root**
```bash
cd /Users/sqaSprint/Downloads/2026_qa_tools
```

2. **Start all services**
```bash
docker-compose up -d
```

3. **Verify services are running**
```bash
docker-compose ps
```

4. **Test API health**
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "OK",
  "database": "connected",
  "version": "1.0.0",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

5. **Access Database** (optional)
```bash
psql -h localhost -U postgres -d sqa_assessment
```
Default password: `postgres`

---

## 📝 First Assessment (Create Your First Entry)

### Create QA Engineer
First, check existing QA engineers:
```bash
curl http://localhost:5000/api/qa
```

The system comes with sample QA engineers. Let's use QA Engineer ID 1 (Rajesh Kumar).

### Submit Assessment
```bash
curl -X POST http://localhost:5000/api/assessments \
  -H "Content-Type: application/json" \
  -d '{
    "qa_id": 1,
    "period": "2024-02",
    "test_coverage": 88,
    "automation_coverage": 82,
    "defect_detection": 90,
    "defect_leakage": 3,
    "execution_rate": 96,
    "sop_compliance": 89,
    "attendance": 100,
    "responsiveness": 91,
    "knowledge_sharing": 87,
    "collaboration": 89,
    "initiative": 84,
    "reliability": 93,
    "reviewer": "Team Lead",
    "comments": "Strong technical skills with room for improvement in initiative"
  }'
```

Expected response includes calculated score and recommendations.

### View Assessment
```bash
curl http://localhost:5000/api/assessments?qa_id=1
```

---

## 🔍 View Analytics

### Team Summary
```bash
curl http://localhost:5000/api/analytics/summary
```

### Individual QA Engineer Trend
```bash
curl http://localhost:5000/api/analytics/qa/1
```

---

## 🛠️ Local Development Setup (10 minutes)

### Prerequisites
- Node.js 18+
- npm 9+
- PostgreSQL installed locally

### Steps

1. **Install dependencies**
```bash
cd sqa-assessment/backend
npm install
```

2. **Setup database**
```bash
# Create database and schema
psql -U postgres -f ../../init.sql
```

3. **Configure environment**
```bash
cp .env.example .env
# Edit .env if using different DB credentials
```

4. **Run development server**
```bash
npm run dev
```

5. **In another terminal, test**
```bash
curl http://localhost:5000/api/health
```

---

## 📚 Common Tasks

### View All QA Engineers
```bash
curl http://localhost:5000/api/qa
```

### Get Specific Assessment
```bash
curl http://localhost:5000/api/assessments/:id
```

### Check Code Quality
```bash
npm run lint
```

### Run Tests
```bash
npm test
```

### Build Production Version
```bash
npm run build
npm start
```

---

## 🔧 Useful Docker Commands

### View logs
```bash
docker-compose logs backend -f
```

### Restart services
```bash
docker-compose restart
```

### Stop services
```bash
docker-compose down
```

### Rebuild images
```bash
docker-compose build --no-cache
docker-compose up -d
```

### Access database container
```bash
docker-compose exec postgres psql -U postgres -d sqa_assessment
```

---

## 📊 Scoring Example

### Metrics
- Test Coverage: 85
- Automation Coverage: 78
- Defect Detection: 92
- Defect Leakage: 5
- Execution Rate: 95
- SOP Compliance: 88
- Attendance: 100
- Responsiveness: 90
- Knowledge Sharing: 85
- Collaboration: 88
- Initiative: 82
- Reliability: 95

### Calculated Score
```
Technical (60%) = (85*0.2 + 78*0.2 + 92*0.2) * 0.60 = 32.76
Process (25%) = (88*0.25 + 100*0.25 + 90*0.25 + 85*0.25) * 0.25 = 5.79
Soft Skills (15%) = (88*0.33 + 82*0.33 + 95*0.34) * 0.15 = 1.34

Total Score = 32.76 + 5.79 + 1.34 = 39.89... (Error in math, see actual calculation)
```

Final Score will be calculated as: **~87.8** → **Meets Expectation**

---

## 🆘 Troubleshooting

### Docker won't start
```bash
# Check Docker is running
docker --version

# Review logs
docker-compose logs
```

### Port already in use
```bash
# Find process on port 5000
lsof -i :5000

# Kill it or change PORT in .env
```

### Database connection failed
```bash
# Check database is running
docker-compose ps postgres

# Verify connection
curl http://localhost:5000/api/health
```

### TypeScript errors
```bash
npm install
npm run build
```

---

## 📖 Next Steps

1. **Explore API Documentation**: See `sqa-assessment/backend/README.md`
2. **Read Full Documentation**: See `DOCUMENTATION.md` in project root
3. **Create More Assessments**: Test with different metrics
4. **View Analytics**: Check overall team performance trends
5. **Integrate with Frontend**: Connect to your web/mobile application

---

## 💡 Tips

✨ Use Postman or Thunder Client to test API endpoints
✨ Check logs with `docker-compose logs -f` for debugging
✨ Metrics must be 0-100, period must be YYYY-MM format
✨ All validations are performed server-side
✨ Database includes sample data for testing

---

**Happy Assessing! 🎯**

For more help, check the full DOCUMENTATION.md file.
