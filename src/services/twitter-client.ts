import { TwitterApi, TweetV2, UserV2 } from 'twitter-api-v2';
import type { Tweet, AgentConfig } from '../types/index.js';

/**
 * Twitter Client Service
 *
 * Handles all Twitter API interactions including:
 * - Fetching tweets and timelines
 * - Posting tweets and threads
 * - Analyzing engagement metrics
 * - Monitoring mentions and trends
 */
export class TwitterClient {
  private client: TwitterApi;
  private readOnlyClient: TwitterApi;

  constructor(config: AgentConfig['twitter']) {
    // Read-write client for posting
    this.client = new TwitterApi({
      appKey: config.apiKey,
      appSecret: config.apiSecret,
      accessToken: config.accessToken,
      accessSecret: config.accessSecret,
    });

    // Read-only client for fetching
    this.readOnlyClient = new TwitterApi(config.bearerToken);
  }

  /**
   * Fetch recent tweets from a specific user
   */
  async getUserTweets(username: string, maxResults = 100): Promise<Tweet[]> {
    try {
      const user = await this.readOnlyClient.v2.userByUsername(username);
      if (!user.data) {
        throw new Error(`User ${username} not found`);
      }

      const tweets = await this.readOnlyClient.v2.userTimeline(user.data.id, {
        max_results: maxResults,
        'tweet.fields': ['created_at', 'public_metrics', 'entities'],
        expansions: ['author_id'],
      });

      return this.transformTweets(tweets.data.data || [], user.data);
    } catch (error) {
      console.error('Error fetching user tweets:', error);
      throw error;
    }
  }

  /**
   * Fetch tweets by search query
   */
  async searchTweets(query: string, maxResults = 100): Promise<Tweet[]> {
    try {
      const tweets = await this.readOnlyClient.v2.search(query, {
        max_results: Math.min(maxResults, 100),
        'tweet.fields': ['created_at', 'public_metrics', 'entities', 'author_id'],
        expansions: ['author_id'],
        'user.fields': ['username'],
      });

      const users = new Map<string, UserV2>();
      tweets.includes?.users?.forEach((user) => users.set(user.id, user));

      return (tweets.data.data || []).map((tweet) => ({
        id: tweet.id,
        text: tweet.text,
        authorId: tweet.author_id || '',
        authorUsername: users.get(tweet.author_id || '')?.username || '',
        createdAt: tweet.created_at || new Date().toISOString(),
        metrics: tweet.public_metrics
          ? {
              likes: tweet.public_metrics.like_count,
              retweets: tweet.public_metrics.retweet_count,
              replies: tweet.public_metrics.reply_count,
              impressions: tweet.public_metrics.impression_count,
            }
          : undefined,
        hashtags: tweet.entities?.hashtags?.map((h) => h.tag) || [],
        mentions: tweet.entities?.mentions?.map((m) => m.username) || [],
        urls: tweet.entities?.urls?.map((u) => u.expanded_url) || [],
      }));
    } catch (error) {
      console.error('Error searching tweets:', error);
      throw error;
    }
  }

  /**
   * Fetch trending topics
   */
  async getTrendingTopics(woeid = 1): Promise<string[]> {
    try {
      // Note: v1.1 endpoint required for trends
      const trends = await this.client.v1.trendsAvailable();
      return trends.slice(0, 20).map((t) => t.name);
    } catch (error) {
      console.error('Error fetching trends:', error);
      return [];
    }
  }

  /**
   * Post a single tweet
   */
  async postTweet(content: string): Promise<string> {
    try {
      const tweet = await this.client.v2.tweet(content);
      console.log(`Tweet posted successfully: ${tweet.data.id}`);
      return tweet.data.id;
    } catch (error) {
      console.error('Error posting tweet:', error);
      throw error;
    }
  }

  /**
   * Post a thread (multiple tweets)
   */
  async postThread(tweets: string[]): Promise<string[]> {
    const tweetIds: string[] = [];

    try {
      let replyToId: string | undefined;

      for (const content of tweets) {
        const tweetOptions: { text: string; reply?: { in_reply_to_tweet_id: string } } = {
          text: content,
        };

        if (replyToId) {
          tweetOptions.reply = { in_reply_to_tweet_id: replyToId };
        }

        const tweet = await this.client.v2.tweet(tweetOptions);
        tweetIds.push(tweet.data.id);
        replyToId = tweet.data.id;

        // Rate limiting protection
        await this.sleep(1000);
      }

      console.log(`Thread posted successfully: ${tweetIds.length} tweets`);
      return tweetIds;
    } catch (error) {
      console.error('Error posting thread:', error);
      throw error;
    }
  }

  /**
   * Get mentions of our account
   */
  async getMentions(maxResults = 50): Promise<Tweet[]> {
    try {
      const me = await this.client.v2.me();
      const mentions = await this.readOnlyClient.v2.userMentionTimeline(me.data.id, {
        max_results: maxResults,
        'tweet.fields': ['created_at', 'public_metrics', 'entities', 'author_id'],
        expansions: ['author_id'],
        'user.fields': ['username'],
      });

      const users = new Map<string, UserV2>();
      mentions.includes?.users?.forEach((user) => users.set(user.id, user));

      return (mentions.data.data || []).map((tweet) => ({
        id: tweet.id,
        text: tweet.text,
        authorId: tweet.author_id || '',
        authorUsername: users.get(tweet.author_id || '')?.username || '',
        createdAt: tweet.created_at || new Date().toISOString(),
        metrics: tweet.public_metrics
          ? {
              likes: tweet.public_metrics.like_count,
              retweets: tweet.public_metrics.retweet_count,
              replies: tweet.public_metrics.reply_count,
            }
          : undefined,
        hashtags: tweet.entities?.hashtags?.map((h) => h.tag) || [],
        mentions: tweet.entities?.mentions?.map((m) => m.username) || [],
      }));
    } catch (error) {
      console.error('Error fetching mentions:', error);
      throw error;
    }
  }

  /**
   * Analyze engagement for a set of tweets
   */
  calculateEngagementMetrics(tweets: Tweet[]): {
    avgLikes: number;
    avgRetweets: number;
    avgReplies: number;
    topPerformers: Tweet[];
    engagementRate: number;
  } {
    const withMetrics = tweets.filter((t) => t.metrics);

    if (withMetrics.length === 0) {
      return {
        avgLikes: 0,
        avgRetweets: 0,
        avgReplies: 0,
        topPerformers: [],
        engagementRate: 0,
      };
    }

    const totals = withMetrics.reduce(
      (acc, tweet) => {
        acc.likes += tweet.metrics!.likes;
        acc.retweets += tweet.metrics!.retweets;
        acc.replies += tweet.metrics!.replies;
        acc.impressions += tweet.metrics!.impressions || 0;
        return acc;
      },
      { likes: 0, retweets: 0, replies: 0, impressions: 0 }
    );

    const count = withMetrics.length;
    const totalEngagements = totals.likes + totals.retweets + totals.replies;

    // Sort by total engagement
    const sorted = [...withMetrics].sort((a, b) => {
      const aEng = (a.metrics?.likes || 0) + (a.metrics?.retweets || 0) + (a.metrics?.replies || 0);
      const bEng = (b.metrics?.likes || 0) + (b.metrics?.retweets || 0) + (b.metrics?.replies || 0);
      return bEng - aEng;
    });

    return {
      avgLikes: totals.likes / count,
      avgRetweets: totals.retweets / count,
      avgReplies: totals.replies / count,
      topPerformers: sorted.slice(0, 5),
      engagementRate: totals.impressions > 0 ? totalEngagements / totals.impressions : 0,
    };
  }

  private transformTweets(tweets: TweetV2[], user: UserV2): Tweet[] {
    return tweets.map((tweet) => ({
      id: tweet.id,
      text: tweet.text,
      authorId: user.id,
      authorUsername: user.username,
      createdAt: tweet.created_at || new Date().toISOString(),
      metrics: tweet.public_metrics
        ? {
            likes: tweet.public_metrics.like_count,
            retweets: tweet.public_metrics.retweet_count,
            replies: tweet.public_metrics.reply_count,
            impressions: tweet.public_metrics.impression_count,
          }
        : undefined,
      hashtags: tweet.entities?.hashtags?.map((h) => h.tag) || [],
      mentions: tweet.entities?.mentions?.map((m) => m.username) || [],
      urls: tweet.entities?.urls?.map((u) => u.expanded_url) || [],
    }));
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

export default TwitterClient;
