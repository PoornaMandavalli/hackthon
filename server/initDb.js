const fs = require('fs');
const path = require('path');
const db = require('./db');

const initDb = async () => {
    try {
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        // Split by semicolon to get individual statements
        // Remove empty statements and whitespace
        const statements = schemaSql
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0);

        console.log(`Found ${statements.length} statements to execute.`);

        for (let i = 0; i < statements.length; i++) {
            const stmt = statements[i];
            console.log(`Executing statement ${i + 1}...`);
            try {
                await db.query(stmt);
                console.log(`Statement ${i + 1} success.`);
            } catch (stmtErr) {
                console.error(`Error executing statement ${i + 1}:`, stmtErr.message);
                // Continue to try creating other tables
            }
        }

        console.log('Database initialization process completed.');
    } catch (err) {
        console.error('Error initializing database:', err);
    } finally {
        // Close the pool
        await db.pool.end();
    }
};

initDb();
