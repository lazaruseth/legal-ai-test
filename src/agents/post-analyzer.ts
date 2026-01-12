import type { AIClient } from '../services/ai-client.js';
import type { Tweet, PostAnalysis } from '../types/index.js';
import {
  REMASTER_IDENTITY,
  CONTENT_PILLARS,
  VOICE_AND_TONE,
} from '../knowledge/remaster-base.js';

/**
 * Post Analyzer Agent
 *
 * Analyzes tweets to extract:
 * - Virality signals and patterns
 * - Content effectiveness
 * - Engagement drivers
 * - Improvement opportunities
 */
export class PostAnalyzer {
  private ai: AIClient;

  constructor(aiClient: AIClient) {
    this.ai = aiClient;
  }

  /**
   * Analyze a single tweet for virality factors
   */
  async analyzeTweet(tweet: Tweet): Promise<PostAnalysis> {
    const systemPrompt = this.getAnalysisSystemPrompt();
    const userPrompt = this.getAnalysisUserPrompt(tweet);

    const analysis = await this.ai.completeJSON<PostAnalysis>(systemPrompt, userPrompt, {
      temperature: 0.3,
      maxTokens: 1500,
    });

    return {
      ...analysis,
      tweetId: tweet.id,
    };
  }

  /**
   * Batch analyze multiple tweets
   */
  async analyzeBatch(tweets: Tweet[]): Promise<PostAnalysis[]> {
    const analyses = await Promise.all(tweets.map((tweet) => this.analyzeTweet(tweet)));
    return analyses;
  }

  /**
   * Extract viral patterns from a set of successful tweets
   */
  async extractViralPatterns(
    tweets: Tweet[],
    minEngagement = 100
  ): Promise<{
    patterns: string[];
    hooks: string[];
    formats: string[];
    topics: string[];
  }> {
    // Filter to high-performing tweets
    const highPerformers = tweets.filter((t) => {
      const engagement = (t.metrics?.likes || 0) + (t.metrics?.retweets || 0) * 2;
      return engagement >= minEngagement;
    });

    if (highPerformers.length === 0) {
      return { patterns: [], hooks: [], formats: [], topics: [] };
    }

    const systemPrompt = `You are an expert social media analyst specializing in viral content patterns.
Your task is to analyze high-performing tweets and extract actionable patterns.

Focus on patterns relevant to Web3, legal tech, and blockchain content.

Respond with a JSON object containing:
{
  "patterns": ["pattern1", "pattern2", ...],
  "hooks": ["hook type 1", "hook type 2", ...],
  "formats": ["format1", "format2", ...],
  "topics": ["topic1", "topic2", ...]
}`;

    const tweetsText = highPerformers
      .map(
        (t) =>
          `Tweet: "${t.text}"
Likes: ${t.metrics?.likes || 0}, Retweets: ${t.metrics?.retweets || 0}`
      )
      .join('\n\n');

    const userPrompt = `Analyze these ${highPerformers.length} high-performing tweets and extract viral patterns:

${tweetsText}

Extract the common patterns that make these tweets successful.`;

    return this.ai.completeJSON(systemPrompt, userPrompt, {
      temperature: 0.4,
      maxTokens: 2000,
    });
  }

  /**
   * Score a draft tweet for predicted virality
   */
  async scoreViralityPotential(
    draftTweet: string,
    context?: string
  ): Promise<{
    score: number;
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
  }> {
    const systemPrompt = `You are a viral content scoring expert for Web3 and legal tech Twitter.
Score the tweet on a scale of 0-1 for viral potential.

Consider:
- Hook strength (first 5 words)
- Emotional resonance
- Clarity and readability
- Call to action presence
- Relevance to Web3/legal audience
- Shareability factor

${context ? `Additional context: ${context}` : ''}

Respond with JSON:
{
  "score": 0.X,
  "strengths": ["strength1", ...],
  "weaknesses": ["weakness1", ...],
  "suggestions": ["suggestion1", ...]
}`;

    return this.ai.completeJSON(systemPrompt, `Score this tweet:\n\n"${draftTweet}"`, {
      temperature: 0.3,
    });
  }

  /**
   * Compare Remaster content against competitors
   */
  async compareWithCompetitors(
    remasterTweets: Tweet[],
    competitorTweets: Tweet[]
  ): Promise<{
    insights: string[];
    gaps: string[];
    opportunities: string[];
    recommendations: string[];
  }> {
    const systemPrompt = `You are a competitive analysis expert for Web3 social media.
Compare the brand's tweets against competitors and identify opportunities.

Brand context:
- Name: ${REMASTER_IDENTITY.name}
- Focus: ${REMASTER_IDENTITY.tagline}

Respond with JSON:
{
  "insights": ["insight1", ...],
  "gaps": ["gap1", ...],
  "opportunities": ["opportunity1", ...],
  "recommendations": ["recommendation1", ...]
}`;

    const remasterText = remasterTweets.slice(0, 10).map((t) => t.text).join('\n---\n');
    const competitorText = competitorTweets.slice(0, 10).map((t) => t.text).join('\n---\n');

    const userPrompt = `Remaster's recent tweets:
${remasterText}

Competitor tweets:
${competitorText}

Provide competitive analysis.`;

    return this.ai.completeJSON(systemPrompt, userPrompt, {
      temperature: 0.4,
      maxTokens: 2000,
    });
  }

  /**
   * Identify optimal posting times from engagement data
   */
  analyzePostingTimes(tweets: Tweet[]): {
    bestDays: string[];
    bestHours: number[];
    worstTimes: string[];
  } {
    const dayEngagement: Record<string, { total: number; count: number }> = {};
    const hourEngagement: Record<number, { total: number; count: number }> = {};

    tweets.forEach((tweet) => {
      if (!tweet.metrics) return;

      const date = new Date(tweet.createdAt);
      const day = date.toLocaleDateString('en-US', { weekday: 'long' });
      const hour = date.getHours();
      const engagement = tweet.metrics.likes + tweet.metrics.retweets * 2 + tweet.metrics.replies;

      if (!dayEngagement[day]) dayEngagement[day] = { total: 0, count: 0 };
      dayEngagement[day].total += engagement;
      dayEngagement[day].count += 1;

      if (!hourEngagement[hour]) hourEngagement[hour] = { total: 0, count: 0 };
      hourEngagement[hour].total += engagement;
      hourEngagement[hour].count += 1;
    });

    // Calculate averages and sort
    const dayAverages = Object.entries(dayEngagement)
      .map(([day, data]) => ({ day, avg: data.total / data.count }))
      .sort((a, b) => b.avg - a.avg);

    const hourAverages = Object.entries(hourEngagement)
      .map(([hour, data]) => ({ hour: parseInt(hour), avg: data.total / data.count }))
      .sort((a, b) => b.avg - a.avg);

    return {
      bestDays: dayAverages.slice(0, 3).map((d) => d.day),
      bestHours: hourAverages.slice(0, 5).map((h) => h.hour),
      worstTimes: hourAverages.slice(-3).map((h) => `${h.hour}:00`),
    };
  }

  private getAnalysisSystemPrompt(): string {
    return `You are an expert Twitter content analyst specializing in Web3 and legal tech content.
Your task is to analyze tweets for virality factors and provide actionable insights.

Context about the brand being analyzed:
- Brand: ${REMASTER_IDENTITY.name}
- Tagline: ${REMASTER_IDENTITY.tagline}
- Voice: ${VOICE_AND_TONE.primary}

Content Pillars: ${CONTENT_PILLARS.map((p) => p.pillar).join(', ')}

Analyze for:
1. Virality Score (0-1): How likely is this to go viral?
2. Sentiment: The emotional tone
3. Topics: Key subjects covered
4. Hooks: Attention-grabbing elements
5. Emotional Triggers: What emotions does it evoke?
6. Content Type: Category of content
7. Strengths: What works well
8. Improvements: What could be better

Respond with a JSON object matching this structure:
{
  "tweetId": "string",
  "viralityScore": 0.X,
  "sentiment": "positive|negative|neutral|excited|urgent",
  "topics": ["topic1", "topic2"],
  "hooks": ["hook1", "hook2"],
  "callToAction": "string or null",
  "emotionalTriggers": ["emotion1", "emotion2"],
  "contentType": "announcement|educational|engagement|meme|thread|promotion|thought_leadership|community",
  "strengthFactors": ["strength1", "strength2"],
  "improvementSuggestions": ["suggestion1", "suggestion2"]
}`;
  }

  private getAnalysisUserPrompt(tweet: Tweet): string {
    return `Analyze this tweet:

Tweet ID: ${tweet.id}
Author: @${tweet.authorUsername}
Content: "${tweet.text}"
Posted: ${tweet.createdAt}
${
  tweet.metrics
    ? `Metrics: ${tweet.metrics.likes} likes, ${tweet.metrics.retweets} RTs, ${tweet.metrics.replies} replies`
    : 'Metrics: Not available'
}
${tweet.hashtags?.length ? `Hashtags: ${tweet.hashtags.join(', ')}` : ''}

Provide comprehensive analysis as JSON.`;
  }
}

export default PostAnalyzer;
