const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  user: 'postgres',
  password: '31862',
  database: 'personal_alert_system',
  port: 5432
});

pool.connect()
  .then(() => console.log('PostgreSQL Connected ✅'))
  .catch(err => console.error('DB connection error ❌', err));

module.exports = pool;
