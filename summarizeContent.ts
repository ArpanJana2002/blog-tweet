import axios from 'axios';
import { BlogFetchedEvent, ContentSummarizedEvent } from '../types';
import { EventOrchestrator } from '../orchestrator';

export class ContentSummarizer {
  private openAiApiKey?: string;

  constructor(openAiApiKey?: string) {
    this.openAiApiKey = openAiApiKey;
  }

  async summarizeContent(content: string, title: string, maxLength: number = 250): Promise<string> {
    console.log('[Step 2] Summarizing blog content...');

    // If OpenAI API key is provided, use AI summarization
    if (this.openAiApiKey) {
      return await this.aiSummarize(content, title, maxLength);
    }

    // Fallback to simple text-based summarization
    return this.simpleSummarize(content, title, maxLength);
  }

  private async aiSummarize(content: string, title: string, maxLength: number): Promise<string> {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a social media expert. Create engaging tweet summaries from blog posts.'
            },
            {
              role: 'user',
              content: `Summarize this blog post in ${maxLength} characters or less for Twitter. Make it engaging and include key points.\n\nTitle: ${title}\n\nContent: ${content.substring(0, 2000)}`
            }
          ],
          max_tokens: 100,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.openAiApiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const summary = response.data.choices[0].message.content.trim();
      console.log('[Step 2] ✓ AI summary generated');
      return summary;
    } catch (error) {
      console.warn('[Step 2] AI summarization failed, falling back to simple summary');
      return this.simpleSummarize(content, title, maxLength);
    }
  }

  private simpleSummarize(content: string, title: string, maxLength: number): string {
    // Remove markdown formatting
    const cleanContent = content
      .replace(/[#*`_~\[\]]/g, '')
      .replace(/\n+/g, ' ')
      .trim();

    // Extract first meaningful paragraph
    const sentences = cleanContent.split(/[.!?]+/).filter(s => s.trim().length > 20);
    
    let summary = `${title}\n\n`;
    let currentLength = summary.length;

    for (const sentence of sentences) {
      const trimmedSentence = sentence.trim();
      if (currentLength + trimmedSentence.length + 2 <= maxLength - 20) {
        summary += trimmedSentence + '. ';
        currentLength = summary.length;
      } else {
        break;
      }
    }

    // Add "Read more" if truncated
    if (currentLength < content.length) {
      summary = summary.trim();
      if (summary.length > maxLength) {
        summary = summary.substring(0, maxLength - 15) + '... Read more!';
      }
    }

    console.log('[Step 2] ✓ Simple summary generated');
    return summary.trim();
  }

  setupEventHandler(orchestrator: EventOrchestrator): void {
    orchestrator.on('BLOG_FETCHED', async (event: BlogFetchedEvent) => {
      const { payload: blogPost } = event;
      
      const summary = await this.summarizeContent(
        blogPost.body_markdown || blogPost.description,
        blogPost.title,
        250 // Twitter allows 280 chars, leave room for link
      );

      const summarizedEvent: ContentSummarizedEvent = {
        type: 'CONTENT_SUMMARIZED',
        payload: {
          originalPost: blogPost,
          summary: summary
        },
        timestamp: new Date()
      };

      await orchestrator.emit(summarizedEvent);
    });
  }
}
