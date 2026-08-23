import EmailJob from "./email-job.model.js";
import EmailEvent from "./email-event.model.js";
import EmailTemplate from "./email-template.model.js";

// EmailJob → EmailEvent
EmailJob.hasMany(EmailEvent, {
  foreignKey: "emailJobId",
  as: "events",
});

EmailEvent.belongsTo(EmailJob, {
  foreignKey: "emailJobId",
  as: "emailJob",
});

// EmailTemplate → EmailJob
EmailTemplate.hasMany(EmailJob, {
  foreignKey: "templateId",
  as: "emailJobs",
});

EmailJob.belongsTo(EmailTemplate, {
  foreignKey: "templateId",
  as: "template",
});

export {
  EmailJob,
  EmailEvent,
  EmailTemplate,
};