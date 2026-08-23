import Redis from "ioredis";
import "dotenv/config";


const redis = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null,
  // enableOfflineQueue: false,
  // retryStrategy(times) {
  //   if (times > 5) {
  //     return null;
  //   }

  //   return Math.min(times * 200, 2000);
  // },
});

redis.on("connect", () => {
  console.log("Connected to Redis");
});

redis.on("error", (error) => {
  console.error("Redis error:", error.message);
});

export { redis };
