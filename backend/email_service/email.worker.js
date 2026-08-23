import { UnrecoverableError, Worker } from "bullmq";
import { redis } from "../config/redis.js";
import EmailJob from "./email.models/email_job.model.js";
import EmailEvent from "./email.models/email_event.model.js";
import { sendEmail } from "./email.provider.js";

const worker = new Worker(
  "email-queue",

  async (job) => {
    const { emailJobId } = job.data;

    if (!emailJobId) {
      throw new Error("emailJobId is required in queue payload");
    }

    console.log("=================================");
    console.log("BullMQ Job ID:", job.id);
    console.log("Email Job ID:", emailJobId);
    console.log("=================================");

    const emailJob = await EmailJob.findByPk(emailJobId);

    if (!emailJob) {
      console.warn(
        `Email job ${emailJobId} not found. Skipping stale queue item.`,
      );
      return;
    }

    // Prevent duplicate processing
    if (emailJob.status === "SENT") {
      console.log(`Email already sent: ${emailJob.id}`);
      return;
    }

    await emailJob.update({
      status: "PROCESSING",
      attempts: (emailJob.attempts || 0) + 1,
    });

    await EmailEvent.create({
      emailJobId: emailJob.id,
      eventType: "PROCESSING",
      metadata: { queueJobId: job.id },
    });

    try {
      const result = await sendEmail({
        to: emailJob.toEmail,
        subject: emailJob.subject,
        html: emailJob.htmlContent || "",
        text: emailJob.textContent || "",
      });

      const providerMessageId =
        result?.messageId || result?.body?.messageId || null;

      await emailJob.update({
        status: "SENT",
        providerMessageId,
        sentAt: new Date(),
        errorMessage: null,
      });

      await EmailEvent.create({
        emailJobId: emailJob.id,
        eventType: "SENT",
        providerEventId: providerMessageId,
        metadata: { queueJobId: job.id },
      });

      console.log(`Email sent: ${emailJob.id}`);

      return result;
    } catch (error) {
      await emailJob.update({
        status: "FAILED",
        errorMessage: error.message,
      });

      await EmailEvent.create({
        emailJobId: emailJob.id,
        eventType: "FAILED",
        metadata: {
          queueJobId: job.id,
          error: error.message,
        },
      });

      console.error(`Email failed: ${emailJob.id}`, error);

      if (error?.statusCode === 401) {
        throw new UnrecoverableError(
          "Brevo unauthorized: allow this server IP in Brevo Authorized IPs",
        );
      }

      throw error;
    }
  },

  {
    connection: redis,
    concurrency: 5,
  },
);

worker.on("completed", (job) => {
  console.log(`Email job completed: ${job.id}`);
});

worker.on("failed", async (job, error) => {
  console.error(`Email job failed: ${job?.id}`, error.message);

  if (!job) return;

  const { emailJobId } = job.data;

  if (!emailJobId) return;

  await EmailJob.update(
    {
      status: "FAILED",
      errorMessage: error.message,
    },
    {
      where: {
        id: emailJobId,
      },
    },
  );
});

export default worker;
