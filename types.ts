// Event types for the orchestration pipeline
export interface BlogPost {
  id: number;
  title: string;
  description: string;
  url: string;
  published_at: string;
  body_markdown: string;
  body_html: string;
  tags: string[];
}

export interface BlogFetchedEvent {
  type: 'BLOG_FETCHED';
  payload: BlogPost;
  timestamp: Date;
}

export interface ContentSummarizedEvent {
  type: 'CONTENT_SUMMARIZED';
  payload: {
    originalPost: BlogPost;
    summary: string;
  };
  timestamp: Date;
}

export interface TweetPostedEvent {
  type: 'TWEET_POSTED';
  payload: {
    tweetId: string;
    text: string;
    url: string;
  };
  timestamp: Date;
}

export interface ErrorEvent {
  type: 'ERROR';
  payload: {
    step: string;
    error: Error;
  };
  timestamp: Date;
}

export type PipelineEvent = 
  | BlogFetchedEvent 
  | ContentSummarizedEvent 
  | TweetPostedEvent 
  | ErrorEvent;

// Event handler type
export type EventHandler<T extends PipelineEvent> = (event: T) => Promise<void>;

// Event emitter interface
export interface EventEmitter {
  on<T extends PipelineEvent>(eventType: T['type'], handler: EventHandler<T>): void;
  emit<T extends PipelineEvent>(event: T): Promise<void>;
}
