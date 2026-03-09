const mysql = require("mysql2/promise");
const dbConfig = require("./db.config");

const pool = mysql.createPool({
    host: dbConfig.host,
    user: dbConfig.user,
    port: dbConfig.port || 3306,
    password: dbConfig.password,
    database: dbConfig.database,
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 10,
    idleTimeout: 60000,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
});

module.exports = pool;
