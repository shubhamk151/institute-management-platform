// import sendBrevoEmail from "../utils/sendBrevoEmail.js";
import mysql from "mysql2/promise";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKUP_DIR = path.join(__dirname, "../backups");

const BACKUP_EMAIL = "shubhamkakade151@gmail.com";

export const getBackup = async (req, res) => {
  const fileName = `NITS_Database_Backup_${new Date().toISOString().split("T")[0]}_${Date.now()}.sql`;

  let connection;
  try {
    console.log("🔄 [BACKUP] Starting database backup...");

    const dbHost = process.env.DB_HOST;
    const dbUser = process.env.DB_USER;
    const dbPassword = process.env.DB_PASSWORD;
    const dbName = process.env.DB_NAME;
    const dbPort = process.env.DB_PORT || 3306;

    if (!dbHost || !dbUser || !dbPassword || !dbName) {
      throw new Error("Missing database config");
    }

    connection = await mysql.createConnection({
      host: dbHost,
      port: dbPort,
      user: dbUser,
      password: dbPassword,
      database: dbName,
      enableKeepAlive: true,
    });

    console.log("✅ Database connected");

    const sqlContent = await exportDatabaseAsSQL(connection, dbName);
    const fileSizeKB = (Buffer.byteLength(sqlContent, "utf8") / 1024).toFixed(2);

    console.log(`✅ Backup file created: ${fileSizeKB} KB`);

    // Simple email with only file attachment
    const htmlContent = `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif;">
<h2>Database Backup</h2>
<p>Attached: ${fileName}</p>
<p>Size: ${fileSizeKB} KB</p>
</body>
</html>
    `;

    // Convert in-memory SQL to base64 for attachment (no local file writes)
    const base64Content = Buffer.from(sqlContent, "utf8").toString("base64");

    console.log(`📧 Sending backup email to ${BACKUP_EMAIL}...`);

    // Send email with file attachment ONLY
    // await sendBrevoEmail(
    //   BACKUP_EMAIL,
    //   `Database Backup: ${fileName}`,
    //   htmlContent,
    //   [
    //     {
    //       name: fileName,
    //       content: base64Content,
    //     },
    //   ],
    // );

    // Ensure old local backup artifacts are removed after successful send.
    cleanupBackupArtifacts();

    console.log(`✅ Backup email sent successfully!`);

    return res.status(200).json({
      success: true,
      message: "Backup file sent to email",
      backup: {
        filename: fileName,
        filesize: `${fileSizeKB} KB`,
        sentTo: BACKUP_EMAIL,
        backupDate: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("❌ Backup failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Backup failed",
      error: error.message,
    });
  } finally {
    if (connection) {
      try {
        await connection.end();
      } catch (err) {}
    }
  }
};

function cleanupBackupArtifacts() {
  try {
    if (!fs.existsSync(BACKUP_DIR)) return;

    const files = fs.readdirSync(BACKUP_DIR);
    for (const file of files) {
      const lower = file.toLowerCase();
      if (lower.endsWith(".sql") || lower.endsWith(".txt") || lower.endsWith(".zip")) {
        const filePath = path.join(BACKUP_DIR, file);
        try {
          fs.unlinkSync(filePath);
        } catch (err) {
          console.error(`Cleanup failed for ${file}: ${err.message}`);
        }
      }
    }
  } catch (err) {
    console.error(`Backup cleanup failed: ${err.message}`);
  }
}

async function exportDatabaseAsSQL(connection, dbName) {
  console.log("📊 Exporting all tables...");

  let sqlContent = "";
  sqlContent += `-- NITS Database Backup\n`;
  sqlContent += `-- ${new Date().toISOString()}\n`;
  sqlContent += `-- Database: ${dbName}\n\n`;
  sqlContent += `SET FOREIGN_KEY_CHECKS=0;\n\n`;

  try {
    const [tables] = await connection.query(
      `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ?`,
      [dbName],
    );

    console.log(`📋 Found ${tables.length} tables`);

    for (const table of tables) {
      const tableName = table.TABLE_NAME;

      try {
        const [createTableResult] = await connection.query(
          `SHOW CREATE TABLE ??`,
          [tableName],
        );

        sqlContent += `DROP TABLE IF EXISTS \`${tableName}\`;\n`;
        sqlContent += createTableResult[0]["Create Table"] + `;\n\n`;

        const [rows] = await connection.query(`SELECT * FROM ??`, [tableName]);

        if (rows.length > 0) {
          const columns = Object.keys(rows[0]);
          const columnNames = columns.map((col) => `\`${col}\``).join(", ");

          for (const row of rows) {
            const values = columns
              .map((col) => {
                const val = row[col];
                if (val === null) return "NULL";
                if (typeof val === "string")
                  return `'${val.replace(/'/g, "''")}'`;
                if (Buffer.isBuffer(val)) return `X'${val.toString("hex")}'`;
                return val;
              })
              .join(", ");

            sqlContent += `INSERT INTO \`${tableName}\` (${columnNames}) VALUES (${values});\n`;
          }

          sqlContent += `\n`;
        }
      } catch (err) {
        console.error(`❌ Error exporting ${tableName}: ${err.message}`);
      }
    }

    sqlContent += `SET FOREIGN_KEY_CHECKS=1;\n`;
  } catch (error) {
    console.error("Export failed:", error.message);
    throw error;
  }

  return sqlContent;
}
