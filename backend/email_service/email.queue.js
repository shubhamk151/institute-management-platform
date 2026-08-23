import { Queue } from "bullmq";
import { redis } from "../config/redis.js";

const emailQueue = new Queue("email-queue", {
  connection: redis,

  defaultJobOptions: {
    attempts: 5,

    backoff: {
      type: "exponential",
      delay: 10000,
    },

    removeOnComplete: {
      age: 24 * 3600,
      count: 1000,
    },

    removeOnFail: false,
  },
});

export default emailQueue;
