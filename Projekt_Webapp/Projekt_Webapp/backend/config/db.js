const mysql = require("mysql2/promise");

// IMPORTANT: Replace with your actual database credentials!
const pool = mysql.createPool({
  host: "localhost",
  user: "root", // Your database username
  password: "", // Your database password
  database: "projekt",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test DB connection
pool
  .getConnection()
  .then((connection) => {
    console.log("Connected to database as id " + connection.threadId);
    connection.release();
  })
  .catch((err) => {
    console.error("Error connecting to the database:", err.message);
  });

module.exports = pool;
