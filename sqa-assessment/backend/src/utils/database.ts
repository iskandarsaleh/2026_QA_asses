/**
 * Database Connection & Utility Functions
 */

import { Pool } from 'pg';
import { Assessment, QAEngineer } from '../types';

class DatabaseService {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'sqa_assessment',
      password: process.env.DB_PASSWORD || 'postgres',
      port: parseInt(process.env.DB_PORT || '5432')
    });

    this.pool.on('error', (err: Error) => {
      console.error('Unexpected error on idle client', err);
    });
  }

  /**
   * Get database connection pool
   */
  getPool(): Pool {
    return this.pool;
  }

  /**
   * Test database connection
   */
  async testConnection(): Promise<boolean> {
    try {
      const client = await this.pool.connect();
      await client.query('SELECT NOW()');
      client.release();
      return true;
    } catch (error) {
      console.error('Database connection test failed:', error);
      return false;
    }
  }

  /**
   * Get all QA engineers
   */
  async getAllQAEngineers(): Promise<QAEngineer[]> {
    const result = await this.pool.query(
      'SELECT id, name, email, designation, join_date FROM qa_engineers ORDER BY name'
    );
    return result.rows;
  }

  /**
   * Get QA engineer by ID
   */
  async getQAEngineerById(id: number): Promise<QAEngineer | null> {
    const result = await this.pool.query(
      'SELECT id, name, email, designation, join_date FROM qa_engineers WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  /**
   * Get all assessments
   */
  async getAllAssessments(): Promise<Assessment[]> {
    const result = await this.pool.query(
      'SELECT * FROM assessments ORDER BY created_at DESC'
    );
    return result.rows;
  }

  /**
   * Get assessments by QA engineer ID
   */
  async getAssessmentsByQAId(qa_id: number): Promise<Assessment[]> {
    const result = await this.pool.query(
      'SELECT * FROM assessments WHERE qa_id = $1 ORDER BY period DESC',
      [qa_id]
    );
    return result.rows;
  }

  /**
   * Get assessment by ID
   */
  async getAssessmentById(id: number): Promise<Assessment | null> {
    const result = await this.pool.query(
      'SELECT * FROM assessments WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  /**
   * Create new assessment
   */
  async createAssessment(assessment: Assessment): Promise<Assessment> {
    const {
      qa_id,
      period,
      score,
      category,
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
      reliability,
      reviewer,
      comments
    } = assessment;

    const result = await this.pool.query(
      `INSERT INTO assessments (
        qa_id, period, score, category,
        test_coverage, automation_coverage, defect_detection, defect_leakage, execution_rate,
        sop_compliance, attendance, responsiveness, knowledge_sharing,
        collaboration, initiative, reliability, reviewer, comments
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
      RETURNING *`,
      [
        qa_id, period, score, category,
        test_coverage, automation_coverage, defect_detection, defect_leakage, execution_rate,
        sop_compliance, attendance, responsiveness, knowledge_sharing,
        collaboration, initiative, reliability, reviewer, comments
      ]
    );

    return result.rows[0];
  }

  /**
   * Update assessment
   */
  async updateAssessment(id: number, assessment: Partial<Assessment>): Promise<Assessment> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    Object.entries(assessment).forEach(([key, value]) => {
      if (value !== undefined && key !== 'id') {
        updates.push(`${key} = $${paramCount}`);
        values.push(value);
        paramCount++;
      }
    });

    values.push(id);
    updates.push(`updated_at = NOW()`);

    const query = `UPDATE assessments SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await this.pool.query(query, values);

    return result.rows[0];
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    await this.pool.end();
  }
}

export default new DatabaseService();
