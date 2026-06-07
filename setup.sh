#!/bin/bash
set -e

PROJECT_NAME="sqa-assessment"
echo "🚀 Setting up SQA Assessment Fullstack App..."

# 1. Create project root
mkdir -p $PROJECT_NAME
cd $PROJECT_NAME

# 2. Create backend
echo "🔧 Creating backend..."
mkdir -p backend/src
cat > backend/package.json << 'EOF'
{
  "name": "sqa-backend",
  "version": "1.0.0",
  "scripts": {
    "dev": "ts-node-dev src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "pg": "^8.11.3",
    "jsonwebtoken": "^9.0.2",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/node": "^20.10.5",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.3.3"
  }
}
EOF

cat > backend/tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  }
}
EOF

# Backend server
mkdir -p backend/src/controllers backend/src/routes backend/src/utils
cat > backend/src/server.ts << 'EOF'
import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import 'dotenv/config';

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432')
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Get all QA engineers
app.get('/api/qa', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM qa_engineers ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Calculate assessment score
const calculateScore = (metrics: any) => {
  const tech = (metrics.test_coverage * 0.20 +
                metrics.automation_coverage * 0.20 +
                metrics.defect_detection * 0.20) * 0.60;
  const process = (metrics.sop_compliance * 0.25 +
                   metrics.attendance * 0.25 +
                   metrics.responsiveness * 0.25 +
                   metrics.knowledge_sharing * 0.25) * 0.25;
  const soft = (metrics.collaboration * 0.33 +
                metrics.initiative * 0.33 +
                metrics.reliability * 0.34) * 0.15;
  return Math.min(100, Math.max(0, tech + process + soft));
};

// Submit assessment
app.post('/api/assessment', async (req, res) => {
  const {
    qa_id,
    period,
    test_coverage,
    automation_coverage,
    defect_detection,
    defect_leakage,
    execution_rate,
    sop_compliance,
    attendance,
    responsiveness,
    knowledge_sharing,
    collaboration,
    initiative,
    reliability
  } = req.body;

  // Simple validation
  if (!qa_id || !period) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const metrics = {
    test_coverage,
    automation_coverage,
    defect_detection,
    defect_leakage,
    execution_rate,
    sop_compliance,
    attendance,
    responsiveness,
    knowledge_sharing,
    collaboration,
    initiative,
    reliability
  };

  const score = calculateScore(metrics);
  let category = 'Needs Improvement';
  if (score >= 90) category = 'Top Performer';
  else if (score >= 75) category = 'Meets Expectation';

  try {
    const result = await pool.query(
      `INSERT INTO assessments (
        qa_id, period, score, category,
        test_coverage, automation_coverage, defect_detection, defect_leakage, execution_rate,
        sop_compliance, attendance, responsiveness, knowledge_sharing,
        collaboration, initiative, reliability
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      RETURNING *`,
      [
        qa_id, period, score, category,
        test_coverage || 0,
        automation_coverage || 0,
        defect_detection || 0,
        defect_leakage || 0,
        execution_rate || 0,
        sop_compliance || 0,
        attendance || 0,
        responsiveness || 0,
        knowledge_sharing || 0,
        collaboration || 0,
        initiative || 0,
        reliability || 0
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save assessment' });
  }
});

// Get assessments by qa_id
app.get('/api/assessment/:qa_id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM assessments WHERE qa_id = $1 ORDER BY period DESC',
      [req.params.qa_id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend running on port ${PORT}`);
});
EOF

# Backend Dockerfile
cat > backend/Dockerfile << 'EOF'
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

EXPOSE 5000

CMD ["npm", "start"]
EOF

# 3. Create frontend
echo "🎨 Creating frontend..."
npx create-react-app@5 frontend --template typescript > /dev/null 2>&1 || echo "⚠️ create-react-app skipped (will use minimal setup)"
cd frontend

# Replace App.tsx
cat > src/App.tsx << 'EOF'
import React, { useState, useEffect } from 'react';

function App() {
  const [qas, setQas] = useState<any[]>([]);
  const [selectedQa, setSelectedQa] = useState<string>('');
  const [assessments, setAssessments] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    period: '2025-12',
    test_coverage: 80,
    automation_coverage: 70,
    defect_detection: 90,
    defect_leakage: 5,
    execution_rate: 95,
    sop_compliance: 100,
    attendance: 95,
    responsiveness: 90,
    knowledge_sharing: 100,
    collaboration: 85,
    initiative: 80,
    reliability: 90
  });

  useEffect(() => {
    fetch('http://localhost:5000/api/qa')
      .then(res => res.json())
      .then(data => {
        setQas(data);
        if (data.length > 0) setSelectedQa(data[0].id);
      });
  }, []);

  useEffect(() => {
    if (selectedQa) {
      fetch(`http://localhost:5000/api/assessment/${selectedQa}`)
        .then(res => res.json())
        .then(data => setAssessments(data));
    }
  }, [selectedQa]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { qa_id: selectedQa, ...formData };
    const res = await fetch('http://localhost:5000/api/assessment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      alert('Assessment submitted!');
      window.location.reload();
    } else {
      alert('Failed to submit');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>📊 SQA Assessment 2026</h1>

      <h2>Submit New Assessment</h2>
      <select value={selectedQa} onChange={e => setSelectedQa(e.target.value)}>
        {qas.map(qa => <option key={qa.id} value={qa.id}>{qa.name}</option>)}
      </select>

      <form onSubmit={handleSubmit}>
        <input type="month" value={formData.period}
          onChange={e => setFormData({...formData, period: e.target.value})} />
        {Object.keys(formData).filter(k => k !== 'period').map(key => (
          <div key={key}>
            <label>{key.replace(/_/g, ' ')}:</label>
            <input type="number" min="0" max="100" value={formData[key as keyof typeof formData]}
              onChange={e => setFormData({...formData, [key]: Number(e.target.value)})} />
          </div>
        ))}
        <button type="submit">Submit Assessment</button>
      </form>

      <h2>Recent Assessments</h2>
      <ul>
        {assessments.map(a => (
          <li key={a.id}>
            {a.period} → Score: <b>{a.score.toFixed(1)}</b> ({a.category})
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
EOF

# Frontend Dockerfile
cd ..
cat > frontend/Dockerfile << 'EOF'
FROM node:18-alpine as build

WORKDIR /app
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
EOF

# 4. Database init script
mkdir -p db/init
cat > db/init/01-init.sql << 'EOF'
CREATE TABLE IF NOT EXISTS qa_engineers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS assessments (
  id SERIAL PRIMARY KEY,
  qa_id INTEGER REFERENCES qa_engineers(id) ON DELETE CASCADE,
  period VARCHAR(7) NOT NULL, -- YYYY-MM
  score NUMERIC(5,2) NOT NULL,
  category VARCHAR(50) NOT NULL,
  test_coverage INTEGER DEFAULT 0,
  automation_coverage INTEGER DEFAULT 0,
  defect_detection INTEGER DEFAULT 0,
  defect_leakage INTEGER DEFAULT 0,
  execution_rate INTEGER DEFAULT 0,
  sop_compliance INTEGER DEFAULT 0,
  attendance INTEGER DEFAULT 0,
  responsiveness INTEGER DEFAULT 0,
  knowledge_sharing INTEGER DEFAULT 0,
  collaboration INTEGER DEFAULT 0,
  initiative INTEGER DEFAULT 0,
  reliability INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(qa_id, period)
);

-- Sample data
INSERT INTO qa_engineers (name, email) VALUES
  ('Budi Santoso', 'budi@example.com'),
  ('Siti Rahayu', 'siti@example.com')
ON CONFLICT DO NOTHING;
EOF

# 5. Docker Compose
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    restart: always
    environment:
      POSTGRES_DB: sqa_db
      POSTGRES_USER: sqa_user
      POSTGRES_PASSWORD: sqa_pass
    ports:
      - "5432:5432"
    volumes:
      - ./db/init:/docker-entrypoint-initdb.d
      - pgdata:/var/lib/postgresql/data

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "5000:5000"
    environment:
      DB_HOST: db
      DB_USER: sqa_user
      DB_PASSWORD: sqa_pass
      DB_NAME: sqa_db
      DB_PORT: 5432
      PORT: 5000
    depends_on:
      - db
    restart: on-failure

  frontend:
    build:
      context: .
      dockerfile: ./frontend/Dockerfile
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  pgdata:
EOF

# 6. Final message
echo ""
echo "✅ Project setup complete!"
echo ""
echo "📥 To run the app:"
echo "   cd $PROJECT_NAME"
echo "   docker-compose up --build"
echo ""
echo "🌐 Open http://localhost in your browser"
echo "🧪 Backend API: http://localhost:5000/api/health"
echo ""
echo "💡 Note: First run may take 2-3 minutes to build containers."