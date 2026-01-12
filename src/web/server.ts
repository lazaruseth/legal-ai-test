import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import * as dotenv from 'dotenv';
import { RemasterTwitterAgent } from '../agents/twitter-agent.js';
import { AIClient } from '../services/ai-client.js';
import { ContentGenerator } from '../agents/content-generator.js';
import { PostAnalyzer } from '../agents/post-analyzer.js';
import type { AgentConfig, GeneratedPost } from '../types/index.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../../public')));

// Initialize AI client and generators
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

// State
let aiClient: AIClient | null = null;
let generator: ContentGenerator | null = null;
let analyzer: PostAnalyzer | null = null;
let generatedQueue: GeneratedPost[] = [];

// Initialize AI components if API key is available
function initializeAI() {
  if (config.ai.apiKey) {
    aiClient = new AIClient(config.ai);
    generator = new ContentGenerator(aiClient);
    analyzer = new PostAnalyzer(aiClient);
    return true;
  }
  return false;
}

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    aiConfigured: !!config.ai.apiKey,
    twitterConfigured: !!config.twitter.apiKey,
  });
});

// Get status
app.get('/api/status', (req, res) => {
  res.json({
    brand: 'Remaster',
    handle: config.remaster.twitterHandle,
    aiProvider: config.ai.provider,
    aiModel: config.ai.model,
    aiConfigured: !!config.ai.apiKey,
    queueSize: generatedQueue.length,
    viralityThreshold: config.settings.viralityThreshold,
  });
});

// Generate single tweet
app.post('/api/generate/tweet', async (req, res) => {
  if (!generator) {
    if (!initializeAI()) {
      return res.status(500).json({ error: 'AI not configured. Set ANTHROPIC_API_KEY or OPENAI_API_KEY in .env' });
    }
  }

  try {
    const { topic, contentType, inspiration } = req.body;

    const post = await generator!.generateTweet({
      topic,
      contentType,
      inspiration,
    });

    generatedQueue.push(post);
    res.json(post);
  } catch (error) {
    console.error('Generation error:', error);
    res.status(500).json({ error: 'Failed to generate tweet' });
  }
});

// Generate multiple tweets
app.post('/api/generate/batch', async (req, res) => {
  if (!generator) {
    if (!initializeAI()) {
      return res.status(500).json({ error: 'AI not configured' });
    }
  }

  try {
    const { count = 3, contentType } = req.body;
    const posts: GeneratedPost[] = [];

    const contentTypes = ['thought_leadership', 'educational', 'engagement', 'community', 'meme'];

    for (let i = 0; i < count; i++) {
      const type = contentType || contentTypes[i % contentTypes.length];
      const post = await generator!.generateTweet({ contentType: type });
      posts.push(post);
      generatedQueue.push(post);
    }

    res.json(posts);
  } catch (error) {
    console.error('Batch generation error:', error);
    res.status(500).json({ error: 'Failed to generate tweets' });
  }
});

// Generate thread
app.post('/api/generate/thread', async (req, res) => {
  if (!generator) {
    if (!initializeAI()) {
      return res.status(500).json({ error: 'AI not configured' });
    }
  }

  try {
    const { topic, length = 5 } = req.body;

    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const thread = await generator!.generateThread({
      topic,
      length,
      includeHook: true,
      includeCTA: true,
    });

    generatedQueue.push(thread);
    res.json(thread);
  } catch (error) {
    console.error('Thread generation error:', error);
    res.status(500).json({ error: 'Failed to generate thread' });
  }
});

// Generate variations
app.post('/api/generate/variations', async (req, res) => {
  if (!generator) {
    if (!initializeAI()) {
      return res.status(500).json({ error: 'AI not configured' });
    }
  }

  try {
    const { idea, count = 5 } = req.body;

    if (!idea) {
      return res.status(400).json({ error: 'Idea is required' });
    }

    const variations = await generator!.generateVariations(idea, count);
    generatedQueue.push(...variations);
    res.json(variations);
  } catch (error) {
    console.error('Variations error:', error);
    res.status(500).json({ error: 'Failed to generate variations' });
  }
});

// Generate meme
app.post('/api/generate/meme', async (req, res) => {
  if (!generator) {
    if (!initializeAI()) {
      return res.status(500).json({ error: 'AI not configured' });
    }
  }

  try {
    const { topic, format, currentTrend } = req.body;

    const meme = await generator!.generateMeme({
      topic,
      format,
      currentTrend,
    });

    generatedQueue.push(meme);
    res.json(meme);
  } catch (error) {
    console.error('Meme generation error:', error);
    res.status(500).json({ error: 'Failed to generate meme' });
  }
});

// Generate content calendar
app.post('/api/generate/calendar', async (req, res) => {
  if (!generator) {
    if (!initializeAI()) {
      return res.status(500).json({ error: 'AI not configured' });
    }
  }

  try {
    const { days = 7 } = req.body;
    const calendar = await generator!.generateContentCalendar(days);
    res.json(calendar);
  } catch (error) {
    console.error('Calendar generation error:', error);
    res.status(500).json({ error: 'Failed to generate calendar' });
  }
});

// Optimize draft
app.post('/api/optimize', async (req, res) => {
  if (!generator) {
    if (!initializeAI()) {
      return res.status(500).json({ error: 'AI not configured' });
    }
  }

  try {
    const { draft, targetScore = 0.8 } = req.body;

    if (!draft) {
      return res.status(400).json({ error: 'Draft is required' });
    }

    const optimized = await generator!.optimizeDraft(draft, targetScore);
    res.json(optimized);
  } catch (error) {
    console.error('Optimization error:', error);
    res.status(500).json({ error: 'Failed to optimize draft' });
  }
});

// Analyze tweet
app.post('/api/analyze', async (req, res) => {
  if (!analyzer) {
    if (!initializeAI()) {
      return res.status(500).json({ error: 'AI not configured' });
    }
  }

  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const score = await analyzer!.scoreViralityPotential(text);
    res.json(score);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(500).json({ error: 'Failed to analyze tweet' });
  }
});

// Get queue
app.get('/api/queue', (req, res) => {
  res.json(generatedQueue);
});

// Clear queue
app.delete('/api/queue', (req, res) => {
  generatedQueue = [];
  res.json({ message: 'Queue cleared' });
});

// Remove from queue
app.delete('/api/queue/:id', (req, res) => {
  const { id } = req.params;
  generatedQueue = generatedQueue.filter((p) => p.id !== id);
  res.json({ message: 'Removed from queue' });
});

// Copy to clipboard endpoint (returns the text for frontend to copy)
app.get('/api/queue/:id/copy', (req, res) => {
  const { id } = req.params;
  const post = generatedQueue.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ error: 'Post not found' });
  }

  let text = post.content;
  if (post.threadParts?.length) {
    text = post.threadParts.join('\n\n');
  }

  res.json({ text });
});

// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../public/index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🚀 REMASTER TWITTER AGENT - WEB UI                          ║
║   Server running at http://localhost:${PORT}                     ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);

  if (!config.ai.apiKey) {
    console.log('⚠️  Warning: AI not configured. Set ANTHROPIC_API_KEY or OPENAI_API_KEY in .env\n');
  } else {
    console.log(`✅ AI configured: ${config.ai.provider} (${config.ai.model})\n`);
  }
});

export default app;
