const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@db:5432/consent_db'
});

module.exports = {
    query: (text, params) => pool.query(text, params),
};
