import axios from 'axios';
import * as cheerio from 'cheerio';
import * as fs from 'fs/promises';
import * as path from 'path';
import type { AIClient } from './ai-client.js';
import type { ContextItem, Tweet } from '../types/index.js';

/**
 * Context Ingestion Service
 *
 * Ingests and processes various content sources to build
 * contextual knowledge for the Twitter agent:
 * - Web pages and articles
 * - Competitor tweets
 * - Industry news
 * - Documentation
 * - User-provided content
 */
export class ContextIngestion {
  private ai: AIClient;
  private contextStore: ContextItem[] = [];
  private dataDir: string;

  constructor(aiClient: AIClient, dataDir = './data') {
    this.ai = aiClient;
    this.dataDir = dataDir;
  }

  /**
   * Load existing context from storage
   */
  async loadContext(): Promise<ContextItem[]> {
    try {
      const filePath = path.join(this.dataDir, 'context.json');
      const data = await fs.readFile(filePath, 'utf-8');
      this.contextStore = JSON.parse(data);
      return this.contextStore;
    } catch {
      this.contextStore = [];
      return [];
    }
  }

  /**
   * Save context to storage
   */
  async saveContext(): Promise<void> {
    const filePath = path.join(this.dataDir, 'context.json');
    await fs.mkdir(this.dataDir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(this.contextStore, null, 2));
  }

  /**
   * Ingest a web page and extract relevant content
   */
  async ingestWebPage(url: string): Promise<ContextItem> {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; RemasterBot/1.0)',
        },
        timeout: 10000,
      });

      const $ = cheerio.load(response.data);

      // Remove scripts, styles, and navigation
      $('script, style, nav, header, footer, aside').remove();

      // Extract main content
      const title = $('title').text().trim();
      const metaDescription = $('meta[name="description"]').attr('content') || '';
      const mainContent = $('main, article, .content, #content, body')
        .first()
        .text()
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 5000);

      // Summarize with AI
      const summary = await this.summarizeContent(mainContent, 'article');

      const contextItem: ContextItem = {
        id: this.generateId(),
        type: 'article',
        source: url,
        content: `${title}\n\n${metaDescription}\n\n${mainContent}`,
        summary,
        relevanceScore: await this.calculateRelevance(summary),
        addedAt: new Date().toISOString(),
        metadata: { title, url },
      };

      this.contextStore.push(contextItem);
      await this.saveContext();

      return contextItem;
    } catch (error) {
      console.error(`Failed to ingest ${url}:`, error);
      throw error;
    }
  }

  /**
   * Ingest tweets as context
   */
  async ingestTweets(tweets: Tweet[], source: string): Promise<ContextItem[]> {
    const items: ContextItem[] = [];

    for (const tweet of tweets) {
      const summary = await this.summarizeContent(tweet.text, 'tweet');

      const contextItem: ContextItem = {
        id: this.generateId(),
        type: 'tweet',
        source,
        content: tweet.text,
        summary,
        relevanceScore: await this.calculateRelevance(tweet.text),
        addedAt: new Date().toISOString(),
        metadata: {
          tweetId: tweet.id,
          author: tweet.authorUsername,
          metrics: tweet.metrics,
        },
      };

      items.push(contextItem);
      this.contextStore.push(contextItem);
    }

    await this.saveContext();
    return items;
  }

  /**
   * Ingest raw text content
   */
  async ingestText(
    text: string,
    type: ContextItem['type'],
    source: string
  ): Promise<ContextItem> {
    const summary = await this.summarizeContent(text, type);

    const contextItem: ContextItem = {
      id: this.generateId(),
      type,
      source,
      content: text,
      summary,
      relevanceScore: await this.calculateRelevance(text),
      addedAt: new Date().toISOString(),
    };

    this.contextStore.push(contextItem);
    await this.saveContext();

    return contextItem;
  }

  /**
   * Ingest a file (text, markdown, JSON)
   */
  async ingestFile(filePath: string): Promise<ContextItem> {
    const content = await fs.readFile(filePath, 'utf-8');
    const ext = path.extname(filePath).toLowerCase();

    let type: ContextItem['type'] = 'documentation';
    if (filePath.includes('competitor')) type = 'competitor';
    if (filePath.includes('trend')) type = 'trend';
    if (filePath.includes('announcement')) type = 'announcement';

    return this.ingestText(content, type, filePath);
  }

  /**
   * Ingest competitor analysis
   */
  async ingestCompetitor(
    name: string,
    tweets: Tweet[],
    website?: string
  ): Promise<ContextItem[]> {
    const items: ContextItem[] = [];

    // Ingest tweets
    const tweetItems = await this.ingestTweets(tweets, `competitor:${name}`);
    items.push(...tweetItems);

    // Ingest website if provided
    if (website) {
      try {
        const webItem = await this.ingestWebPage(website);
        webItem.type = 'competitor';
        items.push(webItem);
      } catch (error) {
        console.warn(`Could not ingest competitor website: ${website}`);
      }
    }

    // Generate competitor summary
    const allContent = items.map((i) => i.summary || i.content).join('\n\n');
    const competitorAnalysis = await this.ai.complete(
      `You are analyzing a competitor in the Web3 legal/IP space.
Summarize their positioning, messaging, and key themes.`,
      `Competitor: ${name}\n\nContent:\n${allContent.slice(0, 3000)}`,
      { temperature: 0.3 }
    );

    const analysisItem: ContextItem = {
      id: this.generateId(),
      type: 'competitor',
      source: `analysis:${name}`,
      content: competitorAnalysis,
      summary: `Competitor analysis: ${name}`,
      relevanceScore: 0.9,
      addedAt: new Date().toISOString(),
      metadata: { competitorName: name },
    };

    items.push(analysisItem);
    this.contextStore.push(analysisItem);
    await this.saveContext();

    return items;
  }

  /**
   * Ingest trending topics and news
   */
  async ingestTrend(
    topic: string,
    relatedTweets: Tweet[],
    newsUrls?: string[]
  ): Promise<ContextItem[]> {
    const items: ContextItem[] = [];

    // Ingest related tweets
    for (const tweet of relatedTweets.slice(0, 10)) {
      const item: ContextItem = {
        id: this.generateId(),
        type: 'trend',
        source: `trend:${topic}`,
        content: tweet.text,
        relevanceScore: await this.calculateRelevance(tweet.text),
        addedAt: new Date().toISOString(),
        metadata: { trend: topic, tweetId: tweet.id },
      };
      items.push(item);
      this.contextStore.push(item);
    }

    // Ingest news articles
    if (newsUrls) {
      for (const url of newsUrls.slice(0, 3)) {
        try {
          const webItem = await this.ingestWebPage(url);
          webItem.type = 'trend';
          webItem.metadata = { ...webItem.metadata, trend: topic };
          items.push(webItem);
        } catch {
          console.warn(`Could not ingest trend URL: ${url}`);
        }
      }
    }

    await this.saveContext();
    return items;
  }

  /**
   * Get relevant context for a topic/query
   */
  async getRelevantContext(query: string, limit = 10): Promise<ContextItem[]> {
    // Score all items against query
    const scored = await Promise.all(
      this.contextStore.map(async (item) => ({
        item,
        score: await this.calculateQueryRelevance(query, item),
      }))
    );

    // Sort by relevance and return top items
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map((s) => s.item);
  }

  /**
   * Get context by type
   */
  getContextByType(type: ContextItem['type']): ContextItem[] {
    return this.contextStore.filter((item) => item.type === type);
  }

  /**
   * Get recent context items
   */
  getRecentContext(hours = 24): ContextItem[] {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    return this.contextStore.filter((item) => new Date(item.addedAt) > cutoff);
  }

  /**
   * Clear old context
   */
  async pruneContext(daysOld = 30): Promise<number> {
    const cutoff = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000);
    const originalLength = this.contextStore.length;

    this.contextStore = this.contextStore.filter(
      (item) => new Date(item.addedAt) > cutoff || item.relevanceScore > 0.8
    );

    await this.saveContext();
    return originalLength - this.contextStore.length;
  }

  /**
   * Get context statistics
   */
  getStats(): {
    total: number;
    byType: Record<string, number>;
    avgRelevance: number;
    oldestItem: string;
    newestItem: string;
  } {
    const byType: Record<string, number> = {};
    let totalRelevance = 0;

    this.contextStore.forEach((item) => {
      byType[item.type] = (byType[item.type] || 0) + 1;
      totalRelevance += item.relevanceScore;
    });

    const sorted = [...this.contextStore].sort(
      (a, b) => new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime()
    );

    return {
      total: this.contextStore.length,
      byType,
      avgRelevance: this.contextStore.length > 0 ? totalRelevance / this.contextStore.length : 0,
      oldestItem: sorted[0]?.addedAt || 'N/A',
      newestItem: sorted[sorted.length - 1]?.addedAt || 'N/A',
    };
  }

  private async summarizeContent(content: string, type: string): Promise<string> {
    if (content.length < 200) return content;

    const response = await this.ai.complete(
      `Summarize this ${type} content in 2-3 sentences, focusing on key points relevant to Web3, legal tech, IP protection, or blockchain.`,
      content.slice(0, 3000),
      { temperature: 0.3, maxTokens: 200 }
    );

    return response.trim();
  }

  private async calculateRelevance(content: string): Promise<number> {
    const keywords = [
      'web3', 'blockchain', 'nft', 'legal', 'ip', 'intellectual property',
      'smart contract', 'digital asset', 'ownership', 'licensing', 'rights',
      'remaster', 'on-chain', 'defi', 'crypto', 'tokenization', 'rwa',
    ];

    const contentLower = content.toLowerCase();
    let matches = 0;

    keywords.forEach((keyword) => {
      if (contentLower.includes(keyword)) matches++;
    });

    // Base relevance from keyword matches
    const baseRelevance = Math.min(matches / 5, 1);

    // Could add AI-based relevance scoring for more accuracy
    return Math.round(baseRelevance * 100) / 100;
  }

  private async calculateQueryRelevance(query: string, item: ContextItem): Promise<number> {
    // Simple keyword overlap for speed
    const queryWords = query.toLowerCase().split(/\s+/);
    const contentWords = (item.summary || item.content).toLowerCase().split(/\s+/);

    const overlap = queryWords.filter((w) => contentWords.includes(w)).length;
    const queryRelevance = overlap / queryWords.length;

    // Combine with base relevance
    return (queryRelevance + item.relevanceScore) / 2;
  }

  private generateId(): string {
    return `ctx_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }
}

export default ContextIngestion;
