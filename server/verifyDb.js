const db = require('./db');

const verifyDb = async () => {
    try {
        console.log('Verifying users table...');
        const res = await db.query('SELECT count(*) FROM users');
        console.log('Users table exists. Count:', res.rows[0].count);
    } catch (err) {
        console.error('Error verifying database:', err);
    } finally {
        await db.pool.end();
    }
};

verifyDb();
