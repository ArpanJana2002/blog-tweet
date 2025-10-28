import { TwitterApi } from 'twitter-api-v2';
import { ContentSummarizedEvent, TweetPostedEvent } from '../types';
import { EventOrchestrator } from '../orchestrator';

export class TwitterPoster {
  private client: TwitterApi;

  constructor(apiKey: string, apiSecret: string, accessToken: string, accessSecret: string) {
    this.client = new TwitterApi({
      appKey: apiKey,
      appSecret: apiSecret,
      accessToken: accessToken,
      accessSecret: accessSecret,
    });
  }

  async postTweet(text: string, url?: string): Promise<{ tweetId: string; url: string }> {
    try {
      console.log('[Step 3] Posting to Twitter...');
      
      // Append blog URL if provided and space allows
      let tweetText = text;
      if (url && (tweetText.length + url.length + 2) <= 280) {
        tweetText = `${tweetText}\n\n${url}`;
      }

      const tweet = await this.client.v2.tweet(tweetText);
      
      const tweetUrl = `https://twitter.com/i/web/status/${tweet.data.id}`;
      console.log(`[Step 3] ✓ Tweet posted: ${tweetUrl}`);
      
      return {
        tweetId: tweet.data.id,
        url: tweetUrl
      };
    } catch (error) {
      console.error('[Step 3] ✗ Failed to post tweet:', error);
      throw error;
    }
  }

  setupEventHandler(orchestrator: EventOrchestrator): void {
    orchestrator.on('CONTENT_SUMMARIZED', async (event: ContentSummarizedEvent) => {
      const { payload } = event;
      const { summary, originalPost } = payload;
      
      const { tweetId, url } = await this.postTweet(summary, originalPost.url);

      const tweetPostedEvent: TweetPostedEvent = {
        type: 'TWEET_POSTED',
        payload: {
          tweetId,
          text: summary,
          url
        },
        timestamp: new Date()
      };

      await orchestrator.emit(tweetPostedEvent);
    });
  }
}
