const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,

    ssl: false,

    serverPublicKey: fs.readFileSync(
        path.join(__dirname, "mysql-public.pem"),
        "utf8"
    )
});

module.exports = db;