import Sequelize from "sequelize";
// import fs from "fs";

// fs.writeFileSync("ca.pem", process.env.DB_CA_CERT);

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: "mysql",
    dialectOptions: {
      ssl: {
        require: true,
        rejectUnauthorized: false,
      },
    },
    logging: false,
  },
);

sequelize
  .authenticate()
  .then(() => console.log("Aiven MySQL connected successfully"))
  .catch((err) => {
    console.error("Database connection failed:", err.message);
  });

export default sequelize;
