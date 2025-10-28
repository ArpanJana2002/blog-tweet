import axios, { AxiosError } from 'axios';
import { BlogPost, BlogFetchedEvent } from '../types';
import { EventOrchestrator } from '../orchestrator';

export class DevToBlogFetcher {
  private DEVTO_API_KEY: string;
  private DEVTO_USERNAME: string;

  constructor(DEVTO_API_KEY: string, DEVTO_USERNAME: string) {
    this.DEVTO_API_KEY = DEVTO_API_KEY;
    this.DEVTO_USERNAME = DEVTO_USERNAME;
  }

  // Returns a BlogPost when available, or null when no posts exist.
  async fetchLatestBlog(): Promise<BlogPost | null> {
    const maxRetries = 3;
    const baseUrl = `https://dev.to/api/articles?username=${this.DEVTO_USERNAME}&per_page=1`;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`[Step 1] Fetching latest blog post for @${this.DEVTO_USERNAME} (attempt ${attempt})...`);

        const response = await axios.get(baseUrl, {
          headers: {
            'api-key': this.DEVTO_API_KEY
          },
          timeout: 10_000
        });

        if (!response.data || response.data.length === 0) {
          // No blog posts found — return null and let the caller handle the situation.
          console.info(`[Step 1] No blog posts found for @${this.DEVTO_USERNAME}.`);
          return null;
        }

        const post = response.data[0];
        console.log(`[Step 1] ✓ Fetched: "${post.title}"`);

        return {
          id: post.id,
          title: post.title,
          description: post.description,
          url: post.url,
          published_at: post.published_at,
          body_markdown: post.body_markdown,
          body_html: post.body_html,
          tags: post.tag_list || []
        };
      } catch (err) {
        const error = err as AxiosError;

        // If it's a 4xx client error, don't retry — something is wrong with the request/auth.
        const status = error.response?.status;
        if (status && status >= 400 && status < 500) {
          console.error(`[Step 1] ✗ Non-retryable error fetching blog (status ${status}):`, error.message);
          throw error;
        }

        // Transient/network/server errors: log and retry with exponential backoff.
        console.warn(`[Step 1] ✗ Attempt ${attempt} failed: ${error.message || String(error)}.`);

        if (attempt < maxRetries) {
          const backoffMs = Math.pow(2, attempt) * 500; // 1s, 2s, 4s roughly
          console.log(`[Step 1] Waiting ${backoffMs}ms before retrying...`);
          await new Promise((res) => setTimeout(res, backoffMs));
          continue;
        }

        console.error('[Step 1] ✗ All retry attempts failed.');
        throw error;
      }
    }

    // Shouldn't reach here, but return null defensively.
    return null;
  }

  setupEventHandler(orchestrator: EventOrchestrator): void {
    // This step can be triggered manually or by a scheduler
    // For now, we'll expose a method to initiate the pipeline
  }

  async initiatePipeline(orchestrator: EventOrchestrator): Promise<void> {
    try {
      const blogPost = await this.fetchLatestBlog();

      if (!blogPost) {
        // Emit a pipeline ERROR event and stop further processing for this run.
        await orchestrator.emit({
          type: 'ERROR',
          payload: {
            step: 'FETCH_BLOG',
            error: new Error('No blog posts found')
          },
          timestamp: new Date()
        } as any);

        return;
      }

      const event: BlogFetchedEvent = {
        type: 'BLOG_FETCHED',
        payload: blogPost,
        timestamp: new Date()
      };

      await orchestrator.emit(event);
    } catch (error) {
      // Any unexpected error — emit as pipeline ERROR so the orchestrator's error handler
      // can log and exit as needed.
      await orchestrator.emit({
        type: 'ERROR',
        payload: {
          step: 'FETCH_BLOG',
          error: error as Error
        },
        timestamp: new Date()
      } as any);
    }
  }
}
