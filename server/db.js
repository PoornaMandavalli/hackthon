const { Pool } = require('pg');
require('dotenv').config();

const connectionString = 'postgresql://neondb_owner:npg_PBf5unRm6GzA@ep-little-glade-a1lhaq5p-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const pool = new Pool({
    connectionString,
    ssl: {
        rejectUnauthorized: false // Required for some hosted Postgres services like Neon if certificate validation fails
    }
});

module.exports = {
    query: (text, params) => pool.query(text, params),
    pool
};
