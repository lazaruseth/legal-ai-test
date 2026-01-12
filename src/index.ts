/**
 * Remaster Twitter Agent
 *
 * AI-powered Twitter content generation and analysis for Remaster.io
 * Focuses on viral content creation for Web3 legal infrastructure.
 *
 * @module remaster-twitter-agent
 */

// Core exports
export { RemasterTwitterAgent } from './agents/twitter-agent.js';
export { PostAnalyzer } from './agents/post-analyzer.js';
export { ContentGenerator } from './agents/content-generator.js';

// Services
export { TwitterClient } from './services/twitter-client.js';
export { AIClient } from './services/ai-client.js';
export { ContextIngestion } from './services/context-ingestion.js';

// Knowledge base
export * from './knowledge/remaster-base.js';

// Types
export * from './types/index.js';

// Quick start example
import * as dotenv from 'dotenv';
import { RemasterTwitterAgent } from './agents/twitter-agent.js';
import type { AgentConfig } from './types/index.js';

dotenv.config();

/**
 * Quick start function to demonstrate agent capabilities
 */
export async function quickStart(): Promise<void> {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🚀 REMASTER TWITTER AGENT                                   ║
║   AI-Powered Viral Content for Web3 Legal Infrastructure      ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);

  const config: AgentConfig = {
    twitter: {
      apiKey: process.env.TWITTER_API_KEY || '',
      apiSecret: process.env.TWITTER_API_SECRET || '',
      accessToken: process.env.TWITTER_ACCESS_TOKEN || '',
      accessSecret: process.env.TWITTER_ACCESS_SECRET || '',
      bearerToken: process.env.TWITTER_BEARER_TOKEN || '',
    },
    ai: {
      provider: (process.env.AI_PROVIDER as 'anthropic' | 'openai') || 'anthropic',
      model: process.env.AI_MODEL || 'claude-sonnet-4-20250514',
      apiKey:
        process.env.AI_PROVIDER === 'openai'
          ? process.env.OPENAI_API_KEY || ''
          : process.env.ANTHROPIC_API_KEY || '',
    },
    remaster: {
      twitterHandle: process.env.REMASTER_TWITTER_HANDLE || '@reabormarket',
      website: process.env.REMASTER_WEBSITE || 'https://remaster.io',
    },
    settings: {
      maxPostsPerDay: parseInt(process.env.MAX_POSTS_PER_DAY || '10'),
      viralityThreshold: parseFloat(process.env.VIRALITY_THRESHOLD || '0.7'),
    },
  };

  // Check for required API keys
  if (!config.ai.apiKey) {
    console.error('❌ Error: AI API key not configured');
    console.log('\nPlease set up your .env file with the following:');
    console.log('  ANTHROPIC_API_KEY=your_key  (for Claude)');
    console.log('  or');
    console.log('  OPENAI_API_KEY=your_key     (for GPT)');
    console.log('  AI_PROVIDER=openai');
    console.log('\nSee .env.example for all configuration options.');
    return;
  }

  const agent = new RemasterTwitterAgent(config);

  try {
    // Initialize agent
    await agent.initialize();
    agent.printStatus();

    // Generate sample posts
    console.log('\n📝 Generating sample viral posts...\n');
    const posts = await agent.generatePosts(3);

    posts.forEach((post, index) => {
      console.log(`\n[${index + 1}] ═══════════════════════════════════════════`);
      console.log(`Type: ${post.type} | Virality Score: ${post.predictedViralityScore}`);
      console.log('───────────────────────────────────────────');
      console.log(post.content);
      if (post.hashtags.length > 0) {
        console.log(`\nHashtags: ${post.hashtags.join(' ')}`);
      }
      console.log('═══════════════════════════════════════════');
    });

    // Generate a sample thread
    console.log('\n\n🧵 Generating sample thread...\n');
    const thread = await agent.generateThread('Why Web3 needs legal infrastructure', 4);

    console.log('═══════════════════════════════════════════');
    console.log(`Thread: ${thread.type} | Score: ${thread.predictedViralityScore}`);
    console.log('───────────────────────────────────────────');
    thread.threadParts?.forEach((part, i) => {
      console.log(`${i + 1}. ${part}\n`);
    });
    console.log('═══════════════════════════════════════════');

    console.log(`
✅ Quick start complete!

Next steps:
1. Set up your Twitter API credentials in .env
2. Run 'npm run agent interactive' for interactive mode
3. Run 'npm run generate' to generate more posts
4. Run 'npm run analyze' to analyze performance

For more commands: npm run agent --help
    `);
  } catch (error) {
    console.error('❌ Error during quick start:', error);
  }
}

// Run quick start if this file is executed directly
const isMainModule = process.argv[1]?.includes('index');
if (isMainModule) {
  quickStart();
}
