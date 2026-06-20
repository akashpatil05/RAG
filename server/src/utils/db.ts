import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Helper to run queries like better-sqlite3 for easier migration
export const db = {
  query: (text: string, params?: any[]) => pool.query(text, params),
  
  // Initialize tables
  init: async () => {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS tenants (
          id VARCHAR(255) PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(255) PRIMARY KEY,
          tenant_id VARCHAR(255) REFERENCES tenants(id),
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL UNIQUE,
          password_hash VARCHAR(255) NOT NULL,
          target_role VARCHAR(255),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS resumes (
          id VARCHAR(255) PRIMARY KEY,
          user_id VARCHAR(255) REFERENCES users(id),
          tenant_id VARCHAR(255) REFERENCES tenants(id),
          file_name VARCHAR(255),
          content TEXT,
          json_extract TEXT,
          ats_score INTEGER,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS messages (
          id VARCHAR(255) PRIMARY KEY,
          user_id VARCHAR(255) REFERENCES users(id),
          tenant_id VARCHAR(255) REFERENCES tenants(id),
          sender VARCHAR(255) NOT NULL,
          time VARCHAR(255),
          text TEXT,
          meta TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS user_skills (
          id VARCHAR(255) PRIMARY KEY,
          user_id VARCHAR(255) REFERENCES users(id),
          tenant_id VARCHAR(255) REFERENCES tenants(id),
          name VARCHAR(255) NOT NULL,
          category VARCHAR(255) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS user_projects (
          id VARCHAR(255) PRIMARY KEY,
          user_id VARCHAR(255) REFERENCES users(id),
          tenant_id VARCHAR(255) REFERENCES tenants(id),
          title VARCHAR(255) NOT NULL,
          description TEXT,
          tech_stack TEXT,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS performance_metrics (
          id VARCHAR(255) PRIMARY KEY,
          user_id VARCHAR(255) REFERENCES users(id),
          tenant_id VARCHAR(255) REFERENCES tenants(id),
          ats_score INTEGER,
          readability INTEGER,
          keywords INTEGER,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );
      `);
      console.log('[Aura DB] PostgreSQL tables initialized');
    } catch (err) {
      console.error('[Aura DB] Failed to initialize PostgreSQL tables', err);
    }
  }
};

db.init();

export default db;
