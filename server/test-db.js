require("dotenv").config();

const mysql = require("mysql2/promise");

async function testConnection() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: Number(process.env.DB_PORT) || 3306,
            ssl: false,
            serverPublicKey: require("fs").readFileSync(
                "./mysql-public.pem",
                "utf8"
            )
        });

        console.log("MySQL connection successful!");

        const [rows] = await connection.query("SELECT 1 AS connected");
        console.log(rows);

        await connection.end();
    } catch (error) {
        console.log("Error code:", error.code);
        console.log("Error message:", error.message);
    }
}

testConnection();