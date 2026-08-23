import { DataTypes } from "sequelize";
import sequelize from "../../config/db.js";

const EmailEvent = sequelize.define(
  "EmailEvent",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },

    emailJobId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: "email_job_id",
    },

    eventType: {
      type: DataTypes.ENUM(
        "QUEUED",
        "PROCESSING",
        "SENT",
        "DELIVERED",
        "FAILED",
        "BOUNCED",
        "COMPLAINED",
        "OPENED",
        "CLICKED",
        "CANCELLED",
      ),
      allowNull: false,
      field: "event_type",
    },

    providerEventId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "provider_event_id",
    },

    metadata: {
      type: DataTypes.JSON,
      allowNull: true,
    },

    occurredAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: "occurred_at",
    },

    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: "created_at",
    },
  },

  {
    tableName: "email_events",

    timestamps: false,

    indexes: [
      {
        fields: ["email_job_id"],
      },
      {
        fields: ["event_type"],
      },
      {
        fields: ["provider_event_id"],
      },
      {
        fields: ["occurred_at"],
      },
    ],
  },
);

export default EmailEvent;
