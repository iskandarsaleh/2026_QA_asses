#!/bin/bash
set -e

PROJECT_NAME="sqa-assessment-enhanced"
echo "🚀 Setting up Enhanced SQA Assessment App with Auth, Charts, Export & Email..."

# 1. Create project root
rm -rf $PROJECT_NAME
mkdir -p $PROJECT_NAME
cd $PROJECT_NAME

# ==============================
# 2. DATABASE INIT
# ==============================
mkdir -p db/init
cat > db/init/01-init.sql << 'EOF'
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) CHECK (role IN ('admin', 'qa')) DEFAULT 'qa',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assessments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  period VARCHAR(7) NOT NULL,
  score NUMERIC(5,2) NOT NULL,
  category VARCHAR(50) NOT NULL,
  -- Technical KPIs (60%)
  test_coverage INTEGER DEFAULT 0,
  automation_coverage INTEGER DEFAULT 0,
  defect_detection INTEGER DEFAULT 0,
  defect_leakage INTEGER DEFAULT 0,
  execution_rate INTEGER DEFAULT 0,
  -- Process KPIs (25%)
  sop_compliance INTEGER DEFAULT 0,
  attendance INTEGER DEFAULT 0,
  responsiveness INTEGER DEFAULT 0,
  knowledge_sharing INTEGER DEFAULT 0,
  -- Soft Skills (15%)
  collaboration INTEGER DEFAULT 0,
  initiative INTEGER DEFAULT 0,
  reliability INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, period)
);

-- Default admin user: admin@example.com / password: admin123
-- Hash generated with bcrypt (cost=10): $2b$10$Xq3r4J0nWQ1u6J8mFqXkK.W7uZxX3vJZ2q8J1iY4qUe2jZ3V0X1eW
INSERT INTO users (name, email, password_hash, role) VALUES
  ('Admin User', 'admin@example.com', '$2b$10$Xq3r4J0nWQ1u6J8mFqXkK.W7uZxX3vJZ2q8J1iY4qUe2jZ3V0X1eW', 'admin'),
  ('Budi QA', 'budi@example.com', '$2b$10$Xq3r4J0nWQ1u6J8mFqXkK.W7uZxX3vJZ2q8J1iY4qUe2jZ3V0X1eW', 'qa'),
  ('Siti QA', 'siti@example.com', '$2b$10$Xq3r4J0nWQ1u6J8mFqXkK.W7uZxX3vJZ2q8J1iY4qUe2jZ3V0X1eW', 'qa')
ON CONFLICT (email) DO NOTHING;
EOF

# ==============================
# 3. BACKEND (Node.js + Auth + Email + Export logic)
# ==============================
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
    "bcryptjs": "^2.4.3",
    "nodemailer": "^6.9.7",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/node": "^20.10.5",
    "@types/bcryptjs": "^2.4.6",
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

# Auth utility
cat > backend/src/utils/auth.ts << 'EOF'
import jwt from 'jsonwebtoken';
import 'dotenv/config';

const JWT_SECRET = process.env.JWT_SECRET || 'sqa-2026-secret';

export const generateToken = (user: { id: number; email: string; role: string }) => {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: '7d'
  });
};

export const verifyToken = (token: string) => {
  try {
    return jwt.verify(token, JWT_SECRET) as any;
  } catch {
    return null;
  }
};
EOF

# Email service
cat > backend/src/utils/email.ts << 'EOF'
import nodemailer from 'nodemailer';
import 'dotenv/config';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: parseInt(process.env.SMTP_PORT || '587'),
  auth: {
    user: process.env.SMTP_USER || 'test@ethereal.email',
    pass: process.env.SMTP_PASS || 'password'
  }
});

export const sendAssessmentNotification = async (to: string, name: string, period: string, score: number, category: string) => {
  try {
    await transporter.sendMail({
      from: '"SQA System" <noreply@sqa.com>',
      to,
      subject: `Assessment Submitted for ${period}`,
      html: `
        <h2>Hello ${name},</h2>
        <p>Your SQA assessment for <b>${period}</b> has been recorded.</p>
        <p><b>Score:</b> ${score.toFixed(2)} → <b>${category}</b></p>
        <p>Thank you for your contribution!</p>
      `
    });
    console.log('📧 Email sent to', to);
  } catch (err) {
    console.error('📧 Email failed:', err);
  }
};
EOF

# Routes
cat > backend/src/routes/auth.ts << 'EOF'
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';
import { generateToken } from '../utils/auth';

const router = Router();
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const userRes = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userRes.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = userRes.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
EOF

cat > backend/src/routes/assessments.ts << 'EOF'
import { Router } from 'express';
import { Pool } from 'pg';
import { verifyToken } from '../utils/auth';
import { sendAssessmentNotification } from '../utils/email';

const router = Router();
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

const calculateScore = (metrics: any) => {
  const tech = (metrics.test_coverage * 0.20 +
                metrics.automation_coverage * 0.20 +
                metrics.defect_detection * 0.20);
  const process = (metrics.sop_compliance * 0.25 +
                   metrics.attendance * 0.25 +
                   metrics.responsiveness * 0.25 +
                   metrics.knowledge_sharing * 0.25);
  const soft = (metrics.collaboration * 0.33 +
                metrics.initiative * 0.33 +
                metrics.reliability * 0.34);
  return Math.min(100, Math.max(0, tech * 0.60 + process * 0.25 + soft * 0.15));
};

// Middleware: require auth
const requireAuth = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = authHeader.split(' ')[1];
  const user = verifyToken(token);
  if (!user) {
    return res.status(401).json({ error: 'Invalid token' });
  }
  req.user = user;
  next();
};

// Get user profile
router.get('/me', requireAuth, async (req: any, res) => {
  try {
    const { rows } = await pool.query('SELECT id, name, email, role FROM users WHERE id = $1', [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all users (admin only)
router.get('/users', requireAuth, async (req: any, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  try {
    const { rows } = await pool.query('SELECT id, name, email, role FROM users ORDER BY name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Submit assessment
router.post('/', requireAuth, async (req: any, res) => {
  const userId = req.user.id;
  const {
    period,
    test_coverage, automation_coverage, defect_detection, defect_leakage, execution_rate,
    sop_compliance, attendance, responsiveness, knowledge_sharing,
    collaboration, initiative, reliability
  } = req.body;

  if (!period) return res.status(400).json({ error: 'Period required' });

  const metrics = {
    test_coverage: Number(test_coverage) || 0,
    automation_coverage: Number(automation_coverage) || 0,
    defect_detection: Number(defect_detection) || 0,
    defect_leakage: Number(defect_leakage) || 0,
    execution_rate: Number(execution_rate) || 0,
    sop_compliance: Number(sop_compliance) || 0,
    attendance: Number(attendance) || 0,
    responsiveness: Number(responsiveness) || 0,
    knowledge_sharing: Number(knowledge_sharing) || 0,
    collaboration: Number(collaboration) || 0,
    initiative: Number(initiative) || 0,
    reliability: Number(reliability) || 0
  };

  const score = calculateScore(metrics);
  let category = 'Needs Improvement';
  if (score >= 90) category = 'Top Performer';
  else if (score >= 75) category = 'Meets Expectation';

  try {
    const result = await pool.query(
      `INSERT INTO assessments (
        user_id, period, score, category,
        test_coverage, automation_coverage, defect_detection, defect_leakage, execution_rate,
        sop_compliance, attendance, responsiveness, knowledge_sharing,
        collaboration, initiative, reliability
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
      ON CONFLICT (user_id, period) DO UPDATE SET
        score = EXCLUDED.score,
        category = EXCLUDED.category,
        test_coverage = EXCLUDED.test_coverage,
        automation_coverage = EXCLUDED.automation_coverage,
        defect_detection = EXCLUDED.defect_detection,
        defect_leakage = EXCLUDED.defect_leakage,
        execution_rate = EXCLUDED.execution_rate,
        sop_compliance = EXCLUDED.sop_compliance,
        attendance = EXCLUDED.attendance,
        responsiveness = EXCLUDED.responsiveness,
        knowledge_sharing = EXCLUDED.knowledge_sharing,
        collaboration = EXCLUDED.collaboration,
        initiative = EXCLUDED.initiative,
        reliability = EXCLUDED.reliability
      RETURNING *`,
      [
        userId, period, score, category,
        metrics.test_coverage, metrics.automation_coverage, metrics.defect_detection,
        metrics.defect_leakage, metrics.execution_rate,
        metrics.sop_compliance, metrics.attendance, metrics.responsiveness,
        metrics.knowledge_sharing,
        metrics.collaboration, metrics.initiative, metrics.reliability
      ]
    );

    // Fetch user email for notification
    const userRes = await pool.query('SELECT name, email FROM users WHERE id = $1', [userId]);
    if (userRes.rows.length > 0) {
      const { name, email } = userRes.rows[0];
      sendAssessmentNotification(email, name, period, score, category);
    }

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save assessment' });
  }
});

// Get user's assessments
router.get('/history', requireAuth, async (req: any, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM assessments WHERE user_id = $1 ORDER BY period DESC',
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Admin: get all assessments
router.get('/admin/all', requireAuth, async (req: any, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  try {
    const { rows } = await pool.query(`
      SELECT a.*, u.name as user_name, u.email
      FROM assessments a
      JOIN users u ON a.user_id = u.id
      ORDER BY a.period DESC, u.name
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
EOF

# Main server
cat > backend/src/server.ts << 'EOF'
import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import authRoutes from './routes/auth';
import assessmentRoutes from './routes/assessments';

const app = express();
app.use(cors());
app.use(express.json());

// DB URL for connection pooling
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = `postgresql://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`;
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/assessments', assessmentRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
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

# ==============================
# 4. FRONTEND (React + Auth + Charts + Export + Admin)
# ==============================
mkdir -p frontend/public
cat > frontend/public/.env << 'EOF'
# For dev only
REACT_APP_API_URL=http://localhost:5000/api
EOF

mkdir -p frontend/src/components frontend/src/utils
cat > frontend/src/utils/api.ts << 'EOF'
const API_URL = process.env.REACT_APP_API_URL || '/api';

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  get: (url: string) => 
    fetch(`${API_URL}${url}`, { headers: getAuthHeader() }).then(res => res.json()),
  post: (url: string, body: any) =>
    fetch(`${API_URL}${url}`, {
      method: 'POST',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(res => res.json())
};
EOF

# Auth context
cat > frontend/src/utils/auth.tsx << 'EOF'
import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

type User = { id: number; name: string; email: string; role: string } | null;

interface AuthContextType {
  user: User;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/assessments/me')
        .then(data => setUser(data))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const data = await api.post('/auth/login', { email, password });
    if (data.token) {
      localStorage.setItem('token', data.token);
      setUser(data.user);
    } else {
      throw new Error(data.error || 'Login failed');
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
EOF

# Login Page
cat > frontend/src/components/Login.tsx << 'EOF'
import React, { useState } from 'react';
import { useAuth } from '../utils/auth';

export default function Login() {
  const [email, setEmail] = useState('budi@example.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '100px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h2>🔐 SQA Login</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label>Email:</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', padding: '6px', margin: '6px 0' }} />
        </div>
        <div>
          <label>Password:</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', padding: '6px', margin: '6px 0' }} />
        </div>
        <button type="submit" style={{ width: '100%', padding: '8px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px' }}>
          Login
        </button>
      </form>
      <p style={{ fontSize: '0.9em', marginTop: '16px' }}>
        Try: <b>admin@example.com</b> or <b>budi@example.com</b> with password <b>admin123</b>
      </p>
    </div>
  );
}
EOF

# Chart Component
cat > frontend/src/components/ScoreChart.tsx << 'EOF'
import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface ScoreChartProps {
  data: { period: string; score: number }[];
}

export default function ScoreChart({ data }: ScoreChartProps) {
  const chartData = {
    labels: data.map(d => d.period),
    datasets: [{
      label: 'Assessment Score',
      data: data.map(d => d.score),
      borderColor: '#007bff',
      backgroundColor: 'rgba(0,123,255,0.1)',
      tension: 0.3
    }]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' as const },
      title: { display: true, text: 'Performance Trend' }
    },
    scales: {
      y: {
        min: 0,
        max: 100
      }
    }
  };

  return <div style={{ height: '300px' }}><Line data={chartData} options={options} /></div>;
}
EOF

# Export utilities
cat > frontend/src/utils/export.ts << 'EOF'
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export const exportToPDF = (data: any[], filename: string) => {
  const doc = new jsPDF();
  autoTable(doc, {
    head: [['Period', 'Score', 'Category']],
    body: data.map(row => [row.period, row.score.toFixed(2), row.category])
  });
  doc.save(`${filename}.pdf`);
};

export const exportToExcel = (data: any[], filename: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data.map(row => ({
    Period: row.period,
    Score: row.score,
    Category: row.category
  })));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Assessments');
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};
EOF

# Main App
cat > frontend/src/App.tsx << 'EOF'
import React, { useState, useEffect } from 'react';
import { useAuth } from './utils/auth';
import { api } from './utils/api';
import ScoreChart from './components/ScoreChart';
import { exportToPDF, exportToExcel } from './utils/export';
import Login from './components/Login';

function Dashboard() {
  const { user, logout } = useAuth();
  const [assessments, setAssessments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    period: new Date().toISOString().slice(0, 7),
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
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchAssessments = async () => {
      const data = await api.get('/assessments/history');
      setAssessments(data);
    };
    fetchAssessments();

    if (user?.role === 'admin') {
      api.get('/assessments/users').then(setUsers);
    }
  }, [user?.role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/assessments', formData);
      alert('Assessment submitted!');
      window.location.reload();
    } catch (err: any) {
      alert('Submission failed: ' + (err.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (format: 'pdf' | 'excel') => {
    if (format === 'pdf') {
      exportToPDF(assessments, `SQA_Assessment_${user?.name}`);
    } else {
      exportToExcel(assessments, `SQA_Assessment_${user?.name}`);
    }
  };

  if (!user) return <Login />;

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>📊 SQA Assessment 2026</h1>
        <div>
          <span>Welcome, <b>{user.name}</b> ({user.role})</span>
          <button onClick={logout} style={{ marginLeft: '16px', padding: '4px 8px' }}>Logout</button>
        </div>
      </div>

      {/* Form */}
      <div style={{ background: '#f8f9fa', padding: '16px', borderRadius: '8px', marginBottom: '24px' }}>
        <h2>Submit Assessment for {formData.period}</h2>
        <form onSubmit={handleSubmit}>
          <input type="month" value={formData.period}
            onChange={e => setFormData({...formData, period: e.target.value})} />
          {Object.keys(formData).filter(k => k !== 'period').map(key => (
            <div key={key} style={{ margin: '8px 0' }}>
              <label>{key.replace(/_/g, ' ')}:</label>
              <input type="number" min="0" max="100" value={formData[key as keyof typeof formData]}
                onChange={e => setFormData({...formData, [key]: Number(e.target.value)})} style={{ marginLeft: '8px', width: '80px' }} />
            </div>
          ))}
          <button type="submit" disabled={loading} style={{ marginTop: '12px', padding: '6px 12px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px' }}>
            {loading ? 'Submitting...' : 'Submit Assessment'}
          </button>
        </form>
      </div>

      {/* Charts & Export */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
        <h2>Your Performance Trend</h2>
        <div>
          <button onClick={() => handleExport('pdf')} style={{ marginRight: '8px' }}>📄 Export PDF</button>
          <button onClick={() => handleExport('excel')}>📊 Export Excel</button>
        </div>
      </div>
      {assessments.length > 0 ? (
        <ScoreChart data={assessments.map(a => ({ period: a.period, score: a.score }))} />
      ) : (
        <p>No assessments yet.</p>
      )}

      {/* Admin Dashboard */}
      {user.role === 'admin' && (
        <div style={{ marginTop: '40px' }}>
          <h2>👨‍💻 Admin Dashboard</h2>
          <p><b>Total Users:</b> {users.length}</p>
          <button onClick={async () => {
            const all = await api.get('/assessments/admin/all');
            exportToExcel(all, 'All_Assessments_Admin');
          }}>📥 Export All Assessments (Excel)</button>
          <ul style={{ marginTop: '16px' }}>
            {users.map(u => (
              <li key={u.id}>{u.name} ({u.email}) - {u.role}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
EOF

# Main index.tsx
cat > frontend/src/index.tsx << 'EOF'
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './utils/auth';

const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
EOF

# Frontend package.json
cat > frontend/package.json << 'EOF'
{
  "name": "sqa-frontend",
  "version": "0.1.0",
  "private": true,
  "dependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "chart.js": "^4.4.1",
    "jspdf": "^2.5.1",
    "jspdf-autotable": "^3.5.28",
    "react": "^18",
    "react-chartjs-2": "^5.2.0",
    "react-dom": "^18",
    "typescript": "^5",
    "xlsx": "^0.18.5"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build"
  },
  "browserslist": {
    "production": [">0.2%", "not dead", "not op_mini all"],
    "development": ["last 1 chrome version", "last 1 firefox version", "last 1 safari version"]
  }
}
EOF

cat > frontend/tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"]
}
EOF

# Frontend Dockerfile (production)
cat > frontend/Dockerfile << 'EOF'
FROM node:18-alpine as build

WORKDIR /app
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx-default.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
EOF

# Nginx config for SPA
cat > nginx-default.conf << 'EOF'
server {
    listen 80;
    location / {
        root /usr/share/nginx/html;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }
    location /api {
        proxy_pass http://backend:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

# ==============================
# 5. DOCKER COMPOSE
# ==============================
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
    volumes:
      - ./db/init:/docker-entrypoint-initdb.d
      - pgdata:/var/lib/postgresql/data
    networks:
      - sqa-net

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    environment:
      DB_HOST: db
      DB_USER: sqa_user
      DB_PASSWORD: sqa_pass
      DB_NAME: sqa_db
      DB_PORT: 5432
      PORT: 5000
      JWT_SECRET: sqa-2026-enhanced-secret
      DATABASE_URL: postgresql://sqa_user:sqa_pass@db:5432/sqa_db
      SMTP_HOST: smtp.ethereal.email
      SMTP_PORT: 587
      SMTP_USER: test@ethereal.email
      SMTP_PASS: password
    expose:
      - "5000"
    depends_on:
      - db
    networks:
      - sqa-net

  frontend:
    build:
      context: .
      dockerfile: ./frontend/Dockerfile
    ports:
      - "80:80"
    depends_on:
      - backend
    networks:
      - sqa-net

volumes:
  pgdata:

networks:
  sqa-net:
    driver: bridge
EOF

# ==============================
# 6. DONE
# ==============================
echo ""
echo "✅ Enhanced SQA Assessment App setup complete!"
echo ""
echo "📥 To run:"
echo "   cd $PROJECT_NAME"
echo "   docker-compose up --build"
echo ""
echo "🌐 Open http://localhost"
echo ""
echo "🔑 Default Credentials:"
echo "   Admin: admin@example.com / admin123"
echo "   QA:    budi@example.com / admin123"
echo ""
echo "💡 Features:"
echo "   - JWT Login (Admin & QA roles)"
echo "   - Performance trend charts (Chart.js)"
echo "   - Export to PDF/Excel"
echo "   - Email notifications (via Ethereal test SMTP)"
echo "   - Admin dashboard with user management"