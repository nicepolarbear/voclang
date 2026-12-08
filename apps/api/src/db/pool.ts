import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

export const pool = mysql.createPool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  dateStrings: ['DATE'],
  timezone: 'Z',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function initDatabase(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS hourly_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      log_date DATE NOT NULL,
      log_hour TINYINT NOT NULL,
      xp_gained INT DEFAULT 0,
      time_spent_seconds INT DEFAULT 0,
      UNIQUE KEY unique_user_hour (user_id, log_date, log_hour),
      CONSTRAINT hourly_logs_ibfk_1 FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);
}
