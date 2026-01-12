import type { AgentConfig, AgentState, Tweet, GeneratedPost, ContextItem } from '../types/index.js';
import { TwitterClient } from '../services/twitter-client.js';
import { AIClient } from '../services/ai-client.js';
import { ContextIngestion } from '../services/context-ingestion.js';
import { PostAnalyzer } from './post-analyzer.js';
import { ContentGenerator } from './content-generator.js';
import { REMASTER_IDENTITY } from '../knowledge/remaster-base.js';

/**
 * Remaster Twitter Agent
 *
 * Main orchestrator that coordinates all components:
 * - Twitter API interactions
 * - Post analysis
 * - Content generation
 * - Context management
 * - Automated workflows
 */
export class RemasterTwitterAgent {
  private twitter: TwitterClient;
  private ai: AIClient;
  private analyzer: PostAnalyzer;
  private generator: ContentGenerator;
  private context: ContextIngestion;
  private config: AgentConfig;
  private state: AgentState;

  constructor(config: AgentConfig) {
    this.config = config;
    this.twitter = new TwitterClient(config.twitter);
    this.ai = new AIClient(config.ai);
    this.analyzer = new PostAnalyzer(this.ai);
    this.generator = new ContentGenerator(this.ai);
    this.context = new ContextIngestion(this.ai);

    this.state = {
      contextWindow: [],
      recentPosts: [],
      generatedQueue: [],
      activeCompaign: null,
      viralPatterns: [],
      lastAnalysis: null,
    };
  }

  /**
   * Initialize the agent - load context and fetch recent data
   */
  async initialize(): Promise<void> {
    console.log('🚀 Initializing Remaster Twitter Agent...');

    // Load saved context
    await this.context.loadContext();
    console.log(`📚 Loaded ${this.context.getStats().total} context items`);

    // Fetch recent tweets from Remaster account
    try {
      const handle = this.config.remaster.twitterHandle.replace('@', '');
      this.state.recentPosts = await this.twitter.getUserTweets(handle, 50);
      console.log(`📊 Fetched ${this.state.recentPosts.length} recent Remaster tweets`);
    } catch (error) {
      console.warn('Could not fetch recent tweets (API may not be configured)');
    }

    // Extract viral patterns from successful posts
    if (this.state.recentPosts.length > 0) {
      const patterns = await this.analyzer.extractViralPatterns(this.state.recentPosts, 50);
      this.state.viralPatterns = patterns.patterns;
      console.log(`🎯 Extracted ${this.state.viralPatterns.length} viral patterns`);
    }

    this.state.lastAnalysis = new Date();
    console.log('✅ Agent initialized successfully');
  }

  /**
   * Generate a batch of viral posts
   */
  async generatePosts(count = 5): Promise<GeneratedPost[]> {
    console.log(`\n📝 Generating ${count} viral posts...`);

    const relevantContext = await this.context.getRelevantContext('web3 legal nft remaster', 10);
    const posts: GeneratedPost[] = [];

    const contentTypes: GeneratedPost['type'][] = [
      'thought_leadership',
      'educational',
      'engagement',
      'announcement',
      'community',
    ];

    for (let i = 0; i < count; i++) {
      const type = contentTypes[i % contentTypes.length];

      try {
        const post = await this.generator.generateTweet({
          contentType: type,
          context: relevantContext,
          viralPatterns: this.state.viralPatterns,
        });

        posts.push(post);
        this.state.generatedQueue.push(post);
        console.log(`  ✓ Generated ${type} post (score: ${post.predictedViralityScore})`);
      } catch (error) {
        console.error(`  ✗ Failed to generate ${type} post:`, error);
      }
    }

    return posts;
  }

  /**
   * Generate a viral thread on a topic
   */
  async generateThread(topic: string, length = 5): Promise<GeneratedPost> {
    console.log(`\n🧵 Generating thread about: ${topic}`);

    const thread = await this.generator.generateThread({
      topic,
      length,
      includeHook: true,
      includeCTA: true,
    });

    this.state.generatedQueue.push(thread);
    console.log(`✅ Generated ${thread.threadParts?.length || 0}-part thread`);

    return thread;
  }

  /**
   * Analyze our recent performance
   */
  async analyzePerformance(): Promise<{
    metrics: ReturnType<TwitterClient['calculateEngagementMetrics']>;
    patterns: Awaited<ReturnType<PostAnalyzer['extractViralPatterns']>>;
    postingTimes: ReturnType<PostAnalyzer['analyzePostingTimes']>;
    topPosts: Awaited<ReturnType<PostAnalyzer['analyzeBatch']>>;
  }> {
    console.log('\n📊 Analyzing recent performance...');

    if (this.state.recentPosts.length === 0) {
      throw new Error('No recent posts to analyze. Run initialize() first.');
    }

    const metrics = this.twitter.calculateEngagementMetrics(this.state.recentPosts);
    const patterns = await this.analyzer.extractViralPatterns(this.state.recentPosts);
    const postingTimes = this.analyzer.analyzePostingTimes(this.state.recentPosts);
    const topPosts = await this.analyzer.analyzeBatch(metrics.topPerformers);

    // Update viral patterns
    this.state.viralPatterns = [...new Set([...this.state.viralPatterns, ...patterns.patterns])];

    console.log('📈 Performance Analysis Complete:');
    console.log(`   Avg Likes: ${metrics.avgLikes.toFixed(1)}`);
    console.log(`   Avg RTs: ${metrics.avgRetweets.toFixed(1)}`);
    console.log(`   Best Days: ${postingTimes.bestDays.join(', ')}`);
    console.log(`   Best Hours: ${postingTimes.bestHours.join(', ')}`);

    return { metrics, patterns, postingTimes, topPosts };
  }

  /**
   * Analyze competitor content
   */
  async analyzeCompetitor(
    handle: string
  ): Promise<Awaited<ReturnType<PostAnalyzer['compareWithCompetitors']>>> {
    console.log(`\n🔍 Analyzing competitor: @${handle}`);

    const competitorTweets = await this.twitter.getUserTweets(handle, 50);

    // Ingest competitor content
    await this.context.ingestCompetitor(handle, competitorTweets);

    // Compare with our content
    const comparison = await this.analyzer.compareWithCompetitors(
      this.state.recentPosts,
      competitorTweets
    );

    console.log('📊 Competitor Analysis Complete');
    console.log(`   Insights: ${comparison.insights.length}`);
    console.log(`   Opportunities: ${comparison.opportunities.length}`);

    return comparison;
  }

  /**
   * Ingest content from a URL
   */
  async ingestUrl(url: string): Promise<ContextItem> {
    console.log(`\n📥 Ingesting: ${url}`);
    const item = await this.context.ingestWebPage(url);
    console.log(`✅ Ingested with relevance score: ${item.relevanceScore}`);
    return item;
  }

  /**
   * Ingest text content
   */
  async ingestText(text: string, source: string): Promise<ContextItem> {
    console.log(`\n📥 Ingesting text from: ${source}`);
    const item = await this.context.ingestText(text, 'documentation', source);
    console.log(`✅ Ingested with relevance score: ${item.relevanceScore}`);
    return item;
  }

  /**
   * Ingest trending topics
   */
  async ingestTrends(): Promise<ContextItem[]> {
    console.log('\n📈 Ingesting trending topics...');

    // Search for Web3-related trending content
    const queries = [
      'web3 legal',
      'nft licensing',
      'blockchain IP',
      'digital ownership',
      'tokenization RWA',
    ];

    const items: ContextItem[] = [];

    for (const query of queries) {
      try {
        const tweets = await this.twitter.searchTweets(query, 20);
        const ingested = await this.context.ingestTrend(query, tweets);
        items.push(...ingested);
        console.log(`  ✓ Ingested ${ingested.length} items for "${query}"`);
      } catch (error) {
        console.warn(`  ✗ Could not search for "${query}"`);
      }
    }

    return items;
  }

  /**
   * Post a tweet (with safety check)
   */
  async postTweet(content: string, dryRun = true): Promise<string | null> {
    // Score the tweet first
    const score = await this.analyzer.scoreViralityPotential(content);

    console.log(`\n📤 Posting tweet (dry run: ${dryRun})`);
    console.log(`   Content: "${content.slice(0, 50)}..."`);
    console.log(`   Virality Score: ${score.score}`);

    if (score.score < this.config.settings.viralityThreshold) {
      console.warn(`⚠️  Score below threshold (${this.config.settings.viralityThreshold})`);
      console.log(`   Suggestions: ${score.suggestions.join(', ')}`);
    }

    if (dryRun) {
      console.log('🔒 Dry run - tweet not posted');
      return null;
    }

    const tweetId = await this.twitter.postTweet(content);
    console.log(`✅ Tweet posted: ${tweetId}`);
    return tweetId;
  }

  /**
   * Post a thread (with safety check)
   */
  async postThread(tweets: string[], dryRun = true): Promise<string[] | null> {
    console.log(`\n📤 Posting thread (${tweets.length} parts, dry run: ${dryRun})`);

    if (dryRun) {
      tweets.forEach((t, i) => console.log(`   ${i + 1}. "${t.slice(0, 50)}..."`));
      console.log('🔒 Dry run - thread not posted');
      return null;
    }

    const tweetIds = await this.twitter.postThread(tweets);
    console.log(`✅ Thread posted: ${tweetIds.length} tweets`);
    return tweetIds;
  }

  /**
   * Optimize a draft tweet
   */
  async optimizeDraft(draft: string): Promise<{
    original: string;
    optimized: string;
    changes: string[];
    newScore: number;
  }> {
    console.log('\n🔧 Optimizing draft...');
    const result = await this.generator.optimizeDraft(draft);
    console.log(`   Score improved: ${result.newScore}`);
    console.log(`   Changes: ${result.changes.join(', ')}`);
    return result;
  }

  /**
   * Get content calendar
   */
  async getContentCalendar(days = 7): Promise<
    Awaited<ReturnType<ContentGenerator['generateContentCalendar']>>
  > {
    console.log(`\n📅 Generating ${days}-day content calendar...`);
    const calendar = await this.generator.generateContentCalendar(days);
    console.log(`✅ Calendar generated with ${calendar.reduce((sum, day) => sum + day.posts.length, 0)} posts`);
    return calendar;
  }

  /**
   * Get the generated post queue
   */
  getQueue(): GeneratedPost[] {
    return this.state.generatedQueue;
  }

  /**
   * Clear the generated post queue
   */
  clearQueue(): void {
    this.state.generatedQueue = [];
  }

  /**
   * Get context statistics
   */
  getContextStats(): ReturnType<ContextIngestion['getStats']> {
    return this.context.getStats();
  }

  /**
   * Export state for persistence
   */
  exportState(): AgentState {
    return { ...this.state };
  }

  /**
   * Print agent status
   */
  printStatus(): void {
    console.log('\n═══════════════════════════════════════════');
    console.log('       REMASTER TWITTER AGENT STATUS');
    console.log('═══════════════════════════════════════════');
    console.log(`Brand: ${REMASTER_IDENTITY.name}`);
    console.log(`Handle: ${this.config.remaster.twitterHandle}`);
    console.log(`AI Provider: ${this.config.ai.provider} (${this.config.ai.model})`);
    console.log('───────────────────────────────────────────');
    console.log(`Recent Posts Loaded: ${this.state.recentPosts.length}`);
    console.log(`Viral Patterns Identified: ${this.state.viralPatterns.length}`);
    console.log(`Posts in Queue: ${this.state.generatedQueue.length}`);
    console.log(`Context Items: ${this.context.getStats().total}`);
    console.log(`Last Analysis: ${this.state.lastAnalysis?.toISOString() || 'Never'}`);
    console.log('═══════════════════════════════════════════\n');
  }
}

export default RemasterTwitterAgent;
