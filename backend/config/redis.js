import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

const redis = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  retryStrategy(times) {
    if (times > 5) {
      return null;
    }

    return Math.min(times * 200, 2000);
  },
});

redis.on("error", (error) => {
  console.error("Redis error:", error.message);
});

export { redis };

// import Redis from "ioredis"

// const redis = new Redis("rediss://default:gQAAAAAAAaieAAIgcDE5YzNmZjRjOGZhYjM0OGYxYTQyZmJhYTBiYzYwMWUwYQ@regular-cattle-108702.upstash.io:6379");
// await redis.set('foo', 'bar');

// export {redis}
