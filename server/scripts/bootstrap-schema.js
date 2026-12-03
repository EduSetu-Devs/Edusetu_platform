/**
 * Creates the initial application schema for a brand-new database.
 * Use once, before `npm run migrate`; normal deployments use migrations only.
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

if (process.env.CONFIRM_DB_BOOTSTRAP !== 'BOOTSTRAP') {
  console.error('[bootstrap] Refusing to create schema. Set CONFIRM_DB_BOOTSTRAP=BOOTSTRAP to confirm an empty-database bootstrap.');
  process.exit(1);
}

const { sequelize } = require('../src/config/db');
require('../src/models');

const getTableName = (row) => Object.values(row)[0];

const run = async () => {
  try {
    await sequelize.authenticate();
    if (sequelize.getDialect() !== 'mysql') {
      throw new Error('Database bootstrap is supported only for MySQL-compatible production databases.');
    }

    const [rows] = await sequelize.query('SHOW TABLES');
    const existingApplicationTables = rows.map(getTableName).filter((name) => name !== 'schema_migrations');
    if (existingApplicationTables.length) {
      throw new Error(`Database is not empty: ${existingApplicationTables.join(', ')}. Run npm run migrate for an existing deployment.`);
    }

    await sequelize.sync();
    console.log('[bootstrap] Initial schema created. Run npm run migrate before starting the production API.');
  } finally {
    await sequelize.close();
  }
};

run().catch((error) => {
  console.error('[bootstrap] Schema bootstrap failed:', error.message);
  process.exit(1);
});
