import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const EmailTemplate = sequelize.define(
  "EmailTemplate",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },

    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    // Example: STUDENT_WELCOME, EXAM_REMINDER
    type: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },

    // Email subject
    // Example: "Welcome {{studentName}}"
    subject: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    // HTML template
    htmlContent: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
      field: "html_content",
    },

    // Plain-text template
    textContent: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "text_content",
    },

    variables: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    status: {
      type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
      allowNull: false,
      defaultValue: "ACTIVE",
    },

    createdBy: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "created_by",
    },
  },

  {
    tableName: "email_templates",
    timestamps: true,
    indexes: [
      {
        fields: ["type"],
        unique: true,
      },
      {
        fields: ["status"],
      },
      {
        fields: ["created_by"],
      },
    ],
  },
);

export default EmailTemplate;
