import cron from "node-cron";
import type { ScheduledTask } from "node-cron";

// Import functions and types correctly
import {
  fetchVideosByCategories,
  fetchTrendingVideosForStorage,
} from "./youtube-fetcher.js";
import type { FormattedVideo } from "./youtube-fetcher.js";
import { videoRepository } from "../repositories/VideoRepository.js";
import { scheduleRedditFetcher } from "./reddit-fetcher.js";

// Define a type for the cronJobs object
interface CronJobRegistry {
  [key: string]: ScheduledTask;
}

// Initialize an object to store our cron jobs with the defined type
const cronJobs: CronJobRegistry = {};

/**
 * Schedule a job to fetch trending videos daily at 9 AM UTC
 */
export const scheduleDailyVideoFetch = (): void => {
  // '0 9 * * *' = Run at 9 AM every day
  cronJobs.dailyFetch = cron.schedule(
    "0 9 * * *",
    async () => {
      console.log(
        "[Cron] Starting daily video fetch at",
        new Date().toISOString()
      );

      try {
        // Fetch videos from all categories
        const videos: FormattedVideo[] = await fetchVideosByCategories();
        console.log(
          `[Cron] Successfully fetched ${videos.length} videos from all categories`
        );

        // Store videos in database
        const processedCount = await videoRepository.bulkCreateOrUpdate(videos);
        console.log(
          `[Cron] Successfully stored ${processedCount} videos in the database`
        );
      } catch (error) {
        // Type the error
        console.error(
          "[Cron] Error in daily video fetch:",
          (error as Error).message
        );
      }
    },
    {
      scheduled: true,
      timezone: "UTC",
    }
  );

  console.log("[Cron] Daily video fetch scheduled for 9 AM UTC");
};

/**
 * Schedule a job to fetch trending videos every ${hour_split} hours UTC
 */
export const scheduleHourlyTrendingFetch = (hour_split: number = 1): void => {
  // '0 */${hour_split} * * *' = Run every ${hour_split} hours
  cronJobs.hourlyTrending = cron.schedule(
    `0 */${hour_split} * * *`,
    async () => {
      console.log(
        "[Cron] Starting hourly trending fetch at",
        new Date().toISOString()
      );

      try {
        // Fetch only general trending videos
        const videos: FormattedVideo[] = await fetchTrendingVideosForStorage({
          maxResults: 50,
        });
        console.log(
          `[Cron] Successfully fetched ${videos.length} trending videos`
        );

        // Store videos in database
        const processedCount = await videoRepository.bulkCreateOrUpdate(videos);
        console.log(
          `[Cron] Successfully stored ${processedCount} trending videos in the database`
        );
      } catch (error) {
        // Type the error
        console.error(
          "[Cron] Error in hourly trending fetch:",
          (error as Error).message
        );
      }
    },
    {
      scheduled: true,
      timezone: "UTC",
    }
  );

  console.log(
    `[Cron] Hourly trending fetch scheduled every ${hour_split} hours UTC`
  );
};

/**
 * Stop all running cron jobs
 */
export const stopAllJobs = (): void => {
  Object.values(cronJobs).forEach((job: ScheduledTask) => job.stop());
  console.log("[Cron] All jobs stopped");
};

/**
 * Initialize all cron jobs
 */
export const initializeCronJobs = (): void => {
  //scheduleDailyVideoFetch(); // Runs at 9 AM UTC every day
  scheduleHourlyTrendingFetch(4); // Runs every 4 hours UTC
  scheduleRedditFetcher(); // Runs every 6 hours for Reddit content
  console.log("[Cron] All jobs initialized");
};

// Exporting individually is often preferred in TypeScript
// export default {
//   initializeCronJobs,
//   stopAllJobs,
//   scheduleDailyVideoFetch,
//   scheduleHourlyTrendingFetch,
// };
