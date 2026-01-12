import { z } from 'zod';

// Tweet/Post Types
export const TweetSchema = z.object({
  id: z.string(),
  text: z.string(),
  authorId: z.string(),
  authorUsername: z.string(),
  createdAt: z.string(),
  metrics: z.object({
    likes: z.number(),
    retweets: z.number(),
    replies: z.number(),
    impressions: z.number().optional(),
    engagementRate: z.number().optional(),
  }).optional(),
  hashtags: z.array(z.string()).optional(),
  mentions: z.array(z.string()).optional(),
  urls: z.array(z.string()).optional(),
});

export type Tweet = z.infer<typeof TweetSchema>;

// Analysis Types
export const PostAnalysisSchema = z.object({
  tweetId: z.string(),
  viralityScore: z.number().min(0).max(1),
  sentiment: z.enum(['positive', 'negative', 'neutral', 'excited', 'urgent']),
  topics: z.array(z.string()),
  hooks: z.array(z.string()),
  callToAction: z.string().optional(),
  emotionalTriggers: z.array(z.string()),
  contentType: z.enum([
    'announcement',
    'educational',
    'engagement',
    'meme',
    'thread',
    'promotion',
    'thought_leadership',
    'community',
  ]),
  strengthFactors: z.array(z.string()),
  improvementSuggestions: z.array(z.string()),
});

export type PostAnalysis = z.infer<typeof PostAnalysisSchema>;

// Generated Post Types
export const GeneratedPostSchema = z.object({
  id: z.string(),
  content: z.string(),
  type: z.enum([
    'announcement',
    'educational',
    'engagement',
    'meme',
    'thread',
    'promotion',
    'thought_leadership',
    'community',
  ]),
  predictedViralityScore: z.number().min(0).max(1),
  hashtags: z.array(z.string()),
  suggestedMedia: z.string().optional(),
  optimalPostTime: z.string().optional(),
  threadParts: z.array(z.string()).optional(),
  context: z.string(),
  createdAt: z.string(),
});

export type GeneratedPost = z.infer<typeof GeneratedPostSchema>;

// Context/Knowledge Types
export const ContextItemSchema = z.object({
  id: z.string(),
  type: z.enum(['tweet', 'article', 'announcement', 'documentation', 'competitor', 'trend']),
  source: z.string(),
  content: z.string(),
  summary: z.string().optional(),
  relevanceScore: z.number().min(0).max(1),
  addedAt: z.string(),
  metadata: z.record(z.unknown()).optional(),
});

export type ContextItem = z.infer<typeof ContextItemSchema>;

// Remaster-specific Types
export const RemasterTopicSchema = z.enum([
  'on_chain_legal',
  'ip_protection',
  'nft_licensing',
  'web3_commerce',
  'digital_ownership',
  'smart_contracts',
  'brand_protection',
  'creator_economy',
  'enterprise_web3',
  'regulatory_compliance',
]);

export type RemasterTopic = z.infer<typeof RemasterTopicSchema>;

// Campaign Types
export const CampaignSchema = z.object({
  id: z.string(),
  name: z.string(),
  objective: z.string(),
  topics: z.array(RemasterTopicSchema),
  targetAudience: z.array(z.string()),
  tonePreferences: z.array(z.string()),
  startDate: z.string(),
  endDate: z.string().optional(),
  posts: z.array(z.string()),
  metrics: z.object({
    totalImpressions: z.number(),
    totalEngagement: z.number(),
    averageViralityScore: z.number(),
  }).optional(),
});

export type Campaign = z.infer<typeof CampaignSchema>;

// Agent State
export interface AgentState {
  contextWindow: ContextItem[];
  recentPosts: Tweet[];
  generatedQueue: GeneratedPost[];
  activeCompaign: Campaign | null;
  viralPatterns: string[];
  lastAnalysis: Date | null;
}

// Configuration
export interface AgentConfig {
  twitter: {
    apiKey: string;
    apiSecret: string;
    accessToken: string;
    accessSecret: string;
    bearerToken: string;
  };
  ai: {
    provider: 'anthropic' | 'openai';
    model: string;
    apiKey: string;
  };
  remaster: {
    twitterHandle: string;
    website: string;
  };
  settings: {
    maxPostsPerDay: number;
    viralityThreshold: number;
  };
}
