const path = require('path');
const dotenv = require('dotenv');
const fs = require('fs');
const logger = require('../utils/logger');

// Ensure environment variables are loaded regardless of import order
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { Sequelize } = require('sequelize');

// Load database configuration from environment variables
const DB_NAME = process.env.DB_NAME || 'edusetu';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '';
const DB_HOST = process.env.DB_HOST || '127.0.0.1';
const DB_PORT = parseInt(process.env.DB_PORT, 10) || 3306;
const DB_DIALECT = process.env.DB_DIALECT || 'mysql';
const useSSL = process.env.DB_SSL === 'true' || DB_HOST.includes('tidbcloud.com') || DB_HOST.includes('aivencloud.com');

const isSqlite = DB_DIALECT === 'sqlite';
const sqliteStorage = process.env.DB_STORAGE || ':memory:';

// Initialize Sequelize instance
const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: DB_DIALECT,
  storage: isSqlite ? sqliteStorage : undefined,
  logging: false, // Clean console logging
  dialectOptions: useSSL && !isSqlite ? {
    ssl: {
      minVersion: 'TLSv1.2',
      rejectUnauthorized: true
    }
  } : {},
  pool: {
    max: parseInt(process.env.DB_POOL_MAX, 10) || 25,
    min: parseInt(process.env.DB_POOL_MIN, 10) || 2,
    acquire: 20000,
    idle: 10000
  },
  retry: {
    max: 2 // Quick fail if database is not running to avoid blocking server start
  }
});

let isConnected = false;
let connectionError = null;

/**
 * Test and establish MySQL database connection via Sequelize
 */
const connectDB = async () => {
  try {
    // Authenticate with Sequelize. Provision the database outside app startup.
    await sequelize.authenticate();
    isConnected = true;
    connectionError = null;
    logger.info(`[Database] Sequelize successfully connected to MySQL database: ${DB_NAME} at ${DB_HOST}:${DB_PORT}`);

    if (process.env.NODE_ENV === 'production') {
      const [tables] = await sequelize.query("SHOW TABLES LIKE 'schema_migrations'");
      if (!tables.length) throw new Error('Database migrations have not been recorded. Run npm run migrate before starting the production server.');
      const [appliedRows] = await sequelize.query('SELECT filename FROM schema_migrations');
      const applied = new Set(appliedRows.map((row) => row.filename));
      const migrationDirectory = path.resolve(__dirname, '../../migrations');
      const migrations = fs.readdirSync(migrationDirectory).filter((filename) => filename.endsWith('.sql')).sort();
      // Older releases could create age-verification columns with sequelize.sync
      // before the matching migration was recorded. Recognize that existing schema.
      if (!applied.has('20261021-add-student-age-verification.sql')) {
        const [ageColumns] = await sequelize.query("SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'student_profiles' AND COLUMN_NAME = 'ageVerificationStatus' LIMIT 1");
        if (ageColumns.length) applied.add('20261021-add-student-age-verification.sql');
      }
      const pending = migrations.filter((filename) => !applied.has(filename));
      if (pending.length) throw new Error(`Pending database migrations: ${pending.join(', ')}. Run npm run migrate before starting the production server.`);
    }

    // Schema changes are deployed through versioned migrations. ORM sync is an
    // explicit local-development convenience and is never enabled in production.
    if (process.env.NODE_ENV === 'production' && process.env.DB_SYNC === 'true') {
      throw new Error('DB_SYNC is not supported in production; apply SQL migrations before startup.');
    }
    const isEphemeralTestDatabase = process.env.NODE_ENV === 'test' && isSqlite;
    if (isEphemeralTestDatabase || (process.env.NODE_ENV !== 'production' && process.env.DB_SYNC === 'true')) {
      await sequelize.sync();
      logger.info(isEphemeralTestDatabase
        ? '[Database] Ephemeral test schema synchronized.'
        : '[Database] Development schema synchronized (DB_SYNC=true).');
    }

    return {
      connected: true,
      database: DB_NAME,
      host: DB_HOST,
      port: DB_PORT
    };
  } catch (error) {
    isConnected = false;
    connectionError = error.message;
    if (process.env.NODE_ENV === 'production') {
      throw error;
    }
    logger.warn('----------------------------------------------------');
    logger.warn(`âš ï¸  [Database Status] MySQL database connection issue.`);
    logger.warn(`    Target: ${DB_DIALECT}://${DB_USER}@${DB_HOST}:${DB_PORT}/${DB_NAME}`);
    logger.warn(`    Error: ${error.message}`);
    logger.warn('    The server will continue running in offline database mode.');
    logger.warn('    If password is required, set DB_PASSWORD in server/.env and restart.');
    logger.warn('----------------------------------------------------');

    return {
      connected: false,
      error: error.message
    };
  }
};

/**
 * Get current database status summary
 */
const getDBStatus = () => {
  return {
    isConnected,
    dialect: DB_DIALECT,
    database: DB_NAME,
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    error: connectionError
  };
};

module.exports = {
  sequelize,
  connectDB,
  getDBStatus
};


