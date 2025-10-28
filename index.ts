import dotenv from 'dotenv';
import { EventOrchestrator } from './orchestrator';
import { DevToBlogFetcher } from './steps/fetchBlog';
import { ContentSummarizer } from './steps/summarizeContent';
import { TwitterPoster } from './steps/postToTwitter';
import { TweetPostedEvent, ErrorEvent } from './types';

// Load environment variables
dotenv.config();

async function main() {
  console.log('🚀 Starting Blog-to-Tweet Automation Pipeline...\n');

  // Validate environment variables
  const requiredEnvVars = [
    'DEVTO_API_KEY',
    'DEVTO_USERNAME',
    'TWITTER_API_KEY',
    'TWITTER_API_SECRET',
    'TWITTER_ACCESS_TOKEN',
    'TWITTER_ACCESS_SECRET'
  ];

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      console.error(`❌ Missing required environment variable: ${envVar}`);
      process.exit(1);
    }
  }

  // Initialize event orchestrator
  const orchestrator = new EventOrchestrator();

  // Initialize pipeline steps
  const blogFetcher = new DevToBlogFetcher(
    process.env.DEVTO_API_KEY!,
    process.env.DEVTO_USERNAME!
  );

  const contentSummarizer = new ContentSummarizer(
    process.env.OPENAI_API_KEY // Optional
  );

  const twitterPoster = new TwitterPoster(
    process.env.TWITTER_API_KEY!,
    process.env.TWITTER_API_SECRET!,
    process.env.TWITTER_ACCESS_TOKEN!,
    process.env.TWITTER_ACCESS_SECRET!
  );

  // Set up event handlers - creating the chain
  contentSummarizer.setupEventHandler(orchestrator);
  twitterPoster.setupEventHandler(orchestrator);

  // Set up completion handler
  orchestrator.on('TWEET_POSTED', async (event: TweetPostedEvent) => {
    console.log('\n✅ Pipeline completed successfully!');
    console.log(`📝 Tweet: ${event.payload.text}`);
    console.log(`🔗 URL: ${event.payload.url}`);
  });

  // Set up error handler
  orchestrator.on('ERROR', async (event: ErrorEvent) => {
    // Handle the no-posts case gracefully: this is not a fatal pipeline error.
    const errMsg = event.payload.error?.message || '';
    if (event.payload.step === 'FETCH_BLOG' && errMsg.includes('No blog posts')) {
      console.info(`\nℹ️ No blog posts found for user. Pipeline finished without posting.`);
      return;
    }

    console.error(`\n❌ Pipeline error at ${event.payload.step}:`);
    console.error(event.payload.error.message);
    // For other errors, exit with non-zero status to surface failure in CLI/schedulers.
    process.exit(1);
  });

  try {
    // Start the pipeline
    await blogFetcher.initiatePipeline(orchestrator);
  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the automation
main().catch(console.error);
