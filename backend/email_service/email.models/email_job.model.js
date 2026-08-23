import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const EmailJob = sequelize.define(
  "EmailJob",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },

    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "user_id",
    },

    templateId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: "template_id",
    },

    fromEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "from_email",
    },

    toEmail: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "to_email",
    },

    cc: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    bcc: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    subject: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    htmlContent: {
      type: DataTypes.TEXT("long"),
      allowNull: true,
      field: "html_content",
    },

    textContent: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "text_content",
    },

    templateData: {
      type: DataTypes.JSON,
      allowNull: true,
      field: "template_data",
    },

    status: {
      type: DataTypes.ENUM(
        "QUEUED",
        "PROCESSING",
        "SENT",
        "DELIVERED",
        "FAILED",
        "BOUNCED",
        "COMPLAINED",
        "CANCELLED",
      ),
      allowNull: false,
      defaultValue: "QUEUED",
    },

    priority: {
      type: DataTypes.TINYINT.UNSIGNED,
      allowNull: true,
      defaultValue: 5,
    },

    attempts: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      defaultValue: 0,
    },

    maxAttempts: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      defaultValue: 5,
      field: "max_attempts",
    },

    provider: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },

    providerMessageId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "provider_message_id",
    },

    scheduledAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "scheduled_at",
    },

    sentAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "sent_at",
    },

    failedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: "failed_at",
    },

    errorCode: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: "error_code",
    },

    errorMessage: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: "error_message",
    },

    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: "created_at",
    },

    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: "updated_at",
    },
  },

  {
    tableName: "email_jobs",
    timestamps: true,
    createdAt: "createdAt",
    updatedAt: "updatedAt",

    indexes: [
      {
        fields: ["user_id"],
      },
      {
        fields: ["template_id"],
      },
      {
        fields: ["status"],
      },
      {
        fields: ["scheduled_at"],
      },
      {
        fields: ["provider_message_id"],
      },
    ],
  },
);

export default EmailJob;
