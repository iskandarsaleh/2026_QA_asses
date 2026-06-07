-- SQA Assessment Database Schema

-- Create QA Engineers table
CREATE TABLE IF NOT EXISTS qa_engineers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  designation VARCHAR(50),
  join_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Assessments table
CREATE TABLE IF NOT EXISTS assessments (
  id SERIAL PRIMARY KEY,
  qa_id INTEGER NOT NULL REFERENCES qa_engineers(id) ON DELETE CASCADE,
  period VARCHAR(7) NOT NULL CHECK (period ~ '^\d{4}-\d{2}$'),
  score NUMERIC(5, 2) NOT NULL CHECK (score >= 0 AND score <= 100),
  category VARCHAR(30) NOT NULL CHECK (category IN ('Top Performer', 'Meets Expectation', 'Needs Improvement')),
  
  -- Technical Skills Metrics
  test_coverage NUMERIC(5, 2) NOT NULL DEFAULT 0,
  automation_coverage NUMERIC(5, 2) NOT NULL DEFAULT 0,
  defect_detection NUMERIC(5, 2) NOT NULL DEFAULT 0,
  defect_leakage NUMERIC(5, 2) NOT NULL DEFAULT 0,
  execution_rate NUMERIC(5, 2) NOT NULL DEFAULT 0,
  
  -- Process Metrics
  sop_compliance NUMERIC(5, 2) NOT NULL DEFAULT 0,
  attendance NUMERIC(5, 2) NOT NULL DEFAULT 0,
  responsiveness NUMERIC(5, 2) NOT NULL DEFAULT 0,
  knowledge_sharing NUMERIC(5, 2) NOT NULL DEFAULT 0,
  
  -- Soft Skills Metrics
  collaboration NUMERIC(5, 2) NOT NULL DEFAULT 0,
  initiative NUMERIC(5, 2) NOT NULL DEFAULT 0,
  reliability NUMERIC(5, 2) NOT NULL DEFAULT 0,
  
  -- Additional fields
  reviewer VARCHAR(100),
  comments TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  -- Unique constraint to prevent duplicate assessments for same QA in same period
  UNIQUE(qa_id, period)
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_assessments_qa_id ON assessments(qa_id);
CREATE INDEX IF NOT EXISTS idx_assessments_period ON assessments(period);
CREATE INDEX IF NOT EXISTS idx_assessments_category ON assessments(category);
CREATE INDEX IF NOT EXISTS idx_assessments_created_at ON assessments(created_at DESC);

-- Create assessment metrics view for analytics
CREATE OR REPLACE VIEW assessment_metrics_summary AS
SELECT
  a.id,
  a.qa_id,
  e.name as qa_name,
  a.period,
  a.score,
  a.category,
  ROUND(AVG(a.test_coverage) OVER (PARTITION BY a.qa_id), 2) as avg_test_coverage,
  ROUND(AVG(a.automation_coverage) OVER (PARTITION BY a.qa_id), 2) as avg_automation_coverage,
  ROUND(AVG(a.score) OVER (PARTITION BY a.qa_id), 2) as qa_avg_score,
  a.created_at
FROM assessments a
JOIN qa_engineers e ON a.qa_id = e.id;

-- Insert sample data
INSERT INTO qa_engineers (name, email, designation, join_date)
VALUES
  ('Rajesh Kumar', 'rajesh@example.com', 'Senior QA Engineer', '2022-01-15'),
  ('Priya Sharma', 'priya@example.com', 'QA Engineer', '2023-06-01'),
  ('Amit Patel', 'amit@example.com', 'QA Lead', '2021-03-20'),
  ('Deepika Singh', 'deepika@example.com', 'QA Engineer', '2023-09-10')
ON CONFLICT (email) DO NOTHING;

-- Insert sample assessment
INSERT INTO assessments (
  qa_id, period, score, category,
  test_coverage, automation_coverage, defect_detection, defect_leakage, execution_rate,
  sop_compliance, attendance, responsiveness, knowledge_sharing,
  collaboration, initiative, reliability,
  reviewer, comments
)
SELECT
  1, '2024-01', 87.5, 'Meets Expectation',
  85, 78, 92, 5, 95, 88, 100, 90, 85, 88, 82, 95,
  'John Manager', 'Excellent performance with strong technical skills'
WHERE NOT EXISTS (SELECT 1 FROM assessments WHERE qa_id = 1 AND period = '2024-01')
ON CONFLICT DO NOTHING;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_qa_engineers_timestamp
BEFORE UPDATE ON qa_engineers
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_assessments_timestamp
BEFORE UPDATE ON assessments
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();
