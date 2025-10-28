# 🤖 Blog-to-Tweet Automation Pipeline

Automated workflow that fetches your latest Dev.to blog post, generates a summary, and posts it to Twitter using **event-driven architecture** with TypeScript.

## 🏗️ Architecture

This project uses an event-driven architecture with chained steps:

```
Step 1: Fetch Blog (Dev.to API)
    ↓ emits BLOG_FETCHED event
Step 2: Summarize Content (AI/Simple)
    ↓ emits CONTENT_SUMMARIZED event
Step 3: Post to Twitter (Twitter API)
    ↓ emits TWEET_POSTED event
Done! ✅
```

## 📋 Prerequisites

- Node.js 18+ and npm
- Dev.to API key
- Twitter API credentials (API Key, Secret, Access Token, Access Secret)
- OpenAI API key (optional, for AI-powered summarization)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd C:\Users\DELL\Documents\blog-to-tweet-automation
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
copy .env.example .env
```

Edit `.env` with your actual credentials:

```env
# Dev.to API Configuration
DEVTO_API_KEY=your_devto_api_key_here
DEVTO_USERNAME=your_devto_username

# Twitter API Configuration
TWITTER_API_KEY=your_twitter_api_key
TWITTER_API_SECRET=your_twitter_api_secret
TWITTER_ACCESS_TOKEN=your_twitter_access_token
TWITTER_ACCESS_SECRET=your_twitter_access_secret

# OpenAI API (optional - for AI summarization)
OPENAI_API_KEY=your_openai_api_key_here
```

### 3. Get API Credentials

#### Dev.to API Key
1. Go to https://dev.to/settings/extensions
2. Generate an API key under "DEV Community API Keys"

#### Twitter API Credentials
1. Apply for Twitter Developer account at https://developer.twitter.com
2. Create a new App in the Developer Portal
3. Generate API Keys and Access Tokens
4. Ensure your app has **Read and Write** permissions

#### OpenAI API Key (Optional)
1. Sign up at https://platform.openai.com
2. Generate an API key from your account settings
3. If not provided, the system will use simple text-based summarization

## 💻 Usage

### Build the project:

```bash
npm run build
```

### Run in development mode:

```bash
npm run dev
```

### Run in production:

```bash
npm start
```

## 📁 Project Structure

```
blog-to-tweet-automation/
├── src/
│   ├── types.ts              # Event types and interfaces
│   ├── orchestrator.ts       # Event orchestration engine
│   ├── index.ts              # Main application entry
│   └── steps/
│       ├── fetchBlog.ts      # Step 1: Fetch from Dev.to
│       ├── summarizeContent.ts # Step 2: Summarize content
│       └── postToTwitter.ts  # Step 3: Post to Twitter
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## 🔄 Event Flow

1. **BLOG_FETCHED**: Triggered when a blog post is fetched from Dev.to
2. **CONTENT_SUMMARIZED**: Triggered when content is summarized
3. **TWEET_POSTED**: Triggered when tweet is successfully posted
4. **ERROR**: Triggered when any step fails

## 🎯 Features

- ✅ Event-driven architecture with typed events
- ✅ Automatic content summarization (AI or rule-based)
- ✅ Twitter character limit handling
- ✅ Error handling and logging
- ✅ Environment-based configuration
- ✅ TypeScript for type safety
- ✅ Modular step-based design

## 🛠️ Customization

### Adjust Summary Length

Edit `src/steps/summarizeContent.ts`:

```typescript
const summary = await this.summarizeContent(
  blogPost.body_markdown || blogPost.description,
  blogPost.title,
  250 // Change this value (max 280 for Twitter)
);
```

### Add New Steps

Create a new step class and register it in `src/index.ts`:

```typescript
class MyNewStep {
  setupEventHandler(orchestrator: EventOrchestrator): void {
    orchestrator.on('PREVIOUS_EVENT', async (event) => {
      // Your logic here
      await orchestrator.emit({ type: 'NEXT_EVENT', ... });
    });
  }
}
```

### Schedule Automation

Use Windows Task Scheduler or cron jobs:

**Windows (Task Scheduler):**
```bash
schtasks /create /tn "BlogToTweet" /tr "node C:\Users\DELL\Documents\blog-to-tweet-automation\dist\index.js" /sc daily /st 09:00
```

**Linux/Mac (crontab):**
```bash
0 9 * * * cd /path/to/project && node dist/index.js
```

## 🐛 Troubleshooting

### "Missing required environment variable"
- Ensure all required variables are set in your `.env` file
- Check for typos in variable names

### Twitter API errors
- Verify your Twitter app has Read and Write permissions
- Check that your access tokens are valid
- Ensure you're not rate-limited

### Dev.to API errors
- Ensure your API key is valid
- Verify your username is correct
- Check if you have published blog posts

### Build errors
- Run `npm install` to ensure all dependencies are installed
- Check that TypeScript is properly configured
- Verify Node.js version is 18 or higher

## 📝 Example Output

```
🚀 Starting Blog-to-Tweet Automation Pipeline...

[Step 1] Fetching latest blog post for @yourusername...
[Step 1] ✓ Fetched: "Your Amazing Blog Post Title"
[Event Emitted] BLOG_FETCHED at 2025-10-27T15:30:00.000Z
[Step 2] Summarizing blog content...
[Step 2] ✓ Simple summary generated
[Event Emitted] CONTENT_SUMMARIZED at 2025-10-27T15:30:02.000Z
[Step 3] Posting to Twitter...
[Step 3] ✓ Tweet posted: https://twitter.com/i/web/status/1234567890
[Event Emitted] TWEET_POSTED at 2025-10-27T15:30:05.000Z

✅ Pipeline completed successfully!
📝 Tweet: Your Amazing Blog Post Title...
🔗 URL: https://twitter.com/i/web/status/1234567890
```

## 🔐 Security Notes

- Never commit your `.env` file to version control
- Keep your API keys secure and rotate them regularly
- Use environment variables for all sensitive data
- Consider using a secrets manager in production

## 📄 License

MIT

## 🤝 Contributing

Feel free to submit issues and pull requests!

## 🆘 Support

If you encounter any issues, please check:
1. All environment variables are correctly set
2. API credentials are valid and have proper permissions
3. You have an active internet connection
4. Your Dev.to account has published posts

For more help, create an issue in the repository.
