import type { AIClient } from '../services/ai-client.js';
import type { GeneratedPost, PostAnalysis, ContextItem, RemasterTopic } from '../types/index.js';
import {
  REMASTER_IDENTITY,
  REMASTER_PRODUCTS,
  REMASTER_USE_CASES,
  REMASTER_DIFFERENTIATORS,
  VOICE_AND_TONE,
  KEY_MESSAGES,
  TRENDING_NARRATIVES,
  HASHTAG_STRATEGY,
  CONTENT_PILLARS,
} from '../knowledge/remaster-base.js';

/**
 * Content Generator Agent
 *
 * Generates viral Twitter content for Remaster.io including:
 * - Single tweets
 * - Twitter threads
 * - Engagement posts
 * - Announcement drafts
 * - Meme concepts
 */
export class ContentGenerator {
  private ai: AIClient;

  constructor(aiClient: AIClient) {
    this.ai = aiClient;
  }

  /**
   * Generate a single viral tweet
   */
  async generateTweet(options: {
    topic?: RemasterTopic;
    contentType?: GeneratedPost['type'];
    context?: ContextItem[];
    viralPatterns?: string[];
    inspiration?: string;
  } = {}): Promise<GeneratedPost> {
    const systemPrompt = this.buildGeneratorSystemPrompt(options);
    const userPrompt = this.buildGeneratorUserPrompt(options);

    const response = await this.ai.completeJSON<Omit<GeneratedPost, 'id' | 'createdAt'>>(
      systemPrompt,
      userPrompt,
      { temperature: 0.8, maxTokens: 1500 }
    );

    return {
      ...response,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Generate multiple tweet variations
   */
  async generateVariations(
    baseIdea: string,
    count = 5
  ): Promise<GeneratedPost[]> {
    const systemPrompt = `${this.getBaseSystemPrompt()}

Generate ${count} unique variations of a tweet idea. Each should have a different angle, hook, or format.

Respond with a JSON array:
[
  {
    "content": "tweet text",
    "type": "content_type",
    "predictedViralityScore": 0.X,
    "hashtags": ["tag1"],
    "context": "why this variation works"
  },
  ...
]`;

    const response = await this.ai.completeJSON<Array<Omit<GeneratedPost, 'id' | 'createdAt'>>>(
      systemPrompt,
      `Create ${count} variations of this tweet idea:\n\n"${baseIdea}"`,
      { temperature: 0.9, maxTokens: 3000 }
    );

    return response.map((post) => ({
      ...post,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
    }));
  }

  /**
   * Generate a Twitter thread
   */
  async generateThread(options: {
    topic: string;
    length?: number;
    includeHook?: boolean;
    includeCTA?: boolean;
  }): Promise<GeneratedPost> {
    const { topic, length = 5, includeHook = true, includeCTA = true } = options;

    const systemPrompt = `${this.getBaseSystemPrompt()}

You are generating a Twitter thread about "${topic}" for Remaster.io.

Thread requirements:
- Length: ${length} tweets
- Each tweet must be under 280 characters
- First tweet must be a powerful hook that makes people want to read more
- Use 🧵 or "Thread:" indicator in first tweet
- Number tweets (1/, 2/, etc.) for clarity
- Build narrative tension throughout
- ${includeCTA ? 'End with a clear call-to-action' : 'End with a memorable conclusion'}
- Mix educational content with personality

Respond with JSON:
{
  "content": "First tweet text",
  "type": "thread",
  "predictedViralityScore": 0.X,
  "hashtags": ["tag1"],
  "threadParts": ["tweet 1", "tweet 2", ...],
  "context": "thread strategy explanation"
}`;

    const response = await this.ai.completeJSON<Omit<GeneratedPost, 'id' | 'createdAt'>>(
      systemPrompt,
      `Create a ${length}-part thread about: ${topic}`,
      { temperature: 0.8, maxTokens: 3000 }
    );

    return {
      ...response,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Generate engagement/reply content
   */
  async generateReply(options: {
    originalTweet: string;
    author: string;
    objective: 'engage' | 'educate' | 'promote' | 'support';
  }): Promise<string> {
    const { originalTweet, author, objective } = options;

    const objectiveInstructions = {
      engage: 'Create a reply that sparks conversation and shows expertise',
      educate: 'Provide valuable information that positions Remaster as a thought leader',
      promote: 'Subtly mention how Remaster solves a relevant problem',
      support: 'Show genuine support and build community goodwill',
    };

    const systemPrompt = `${this.getBaseSystemPrompt()}

You are crafting a reply tweet for Remaster's Twitter account.

Objective: ${objectiveInstructions[objective]}

Rules:
- Be authentic, not salesy
- Add value to the conversation
- Stay under 280 characters
- Match the tone of the original when appropriate
- Never be negative about competitors`;

    const response = await this.ai.complete(
      systemPrompt,
      `Reply to this tweet from @${author}:\n\n"${originalTweet}"\n\nCraft a ${objective} reply.`,
      { temperature: 0.7, maxTokens: 300 }
    );

    return response.trim();
  }

  /**
   * Generate announcement tweet for news/updates
   */
  async generateAnnouncement(options: {
    news: string;
    importance: 'major' | 'minor' | 'routine';
    includeEmoji?: boolean;
  }): Promise<GeneratedPost> {
    const { news, importance, includeEmoji = true } = options;

    const importanceGuide = {
      major: 'This is BIG news. Make it exciting and impactful. Consider a thread.',
      minor: 'Good news to share. Keep it concise but enthusiastic.',
      routine: 'Standard update. Professional and clear.',
    };

    const systemPrompt = `${this.getBaseSystemPrompt()}

You are creating an announcement tweet for Remaster.io.

Importance Level: ${importance}
Guide: ${importanceGuide[importance]}
${includeEmoji ? 'Use 1-2 relevant emojis strategically' : 'No emojis'}

Respond with JSON:
{
  "content": "announcement tweet",
  "type": "announcement",
  "predictedViralityScore": 0.X,
  "hashtags": ["tag1"],
  "suggestedMedia": "description of ideal accompanying image/video",
  "context": "why this framing works"
}`;

    const response = await this.ai.completeJSON<Omit<GeneratedPost, 'id' | 'createdAt'>>(
      systemPrompt,
      `Create an announcement for: ${news}`,
      { temperature: 0.7 }
    );

    return {
      ...response,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Generate meme/humor content
   */
  async generateMeme(options: {
    format?: string;
    topic?: string;
    currentTrend?: string;
  } = {}): Promise<GeneratedPost> {
    const { format, topic, currentTrend } = options;

    const systemPrompt = `${this.getBaseSystemPrompt()}

You are creating a meme/humor tweet for Remaster.io.

Requirements:
- Must be actually funny (not cringe corporate humor)
- Relatable to Web3/legal tech audience
- Brand-safe but not boring
- Under 280 characters
${format ? `- Use this meme format: ${format}` : '- Choose an appropriate meme format'}
${currentTrend ? `- Reference this trend: ${currentTrend}` : ''}

Popular formats to consider:
- "Nobody: / Absolutely nobody: / [Brand]:"
- "POV: [scenario]"
- "[Thing] but [unexpected twist]"
- Relatable observations
- Self-deprecating Web3 humor

Respond with JSON:
{
  "content": "meme tweet text",
  "type": "meme",
  "predictedViralityScore": 0.X,
  "hashtags": [],
  "suggestedMedia": "description of meme image if applicable",
  "context": "why this is funny"
}`;

    const response = await this.ai.completeJSON<Omit<GeneratedPost, 'id' | 'createdAt'>>(
      systemPrompt,
      topic ? `Create a meme about: ${topic}` : 'Create a viral meme tweet',
      { temperature: 0.95, maxTokens: 1000 }
    );

    return {
      ...response,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Generate content calendar suggestions
   */
  async generateContentCalendar(days = 7): Promise<
    Array<{
      day: number;
      posts: Array<{
        time: string;
        type: string;
        topic: string;
        hook: string;
      }>;
    }>
  > {
    const systemPrompt = `${this.getBaseSystemPrompt()}

Create a ${days}-day content calendar for Remaster.io's Twitter.

Requirements:
- 2-4 posts per day
- Mix of content types: ${CONTENT_PILLARS.map((p) => p.pillar).join(', ')}
- Optimal posting times (9am, 12pm, 3pm, 6pm ET work well)
- Each post needs: type, topic, and hook (first line)
- Build narrative arcs across days
- Include engagement posts, not just broadcasts

Respond with JSON array:
[
  {
    "day": 1,
    "posts": [
      {
        "time": "9:00 AM",
        "type": "educational",
        "topic": "topic description",
        "hook": "First line of the tweet"
      }
    ]
  }
]`;

    return this.ai.completeJSON(systemPrompt, `Generate a ${days}-day content calendar`, {
      temperature: 0.7,
      maxTokens: 4000,
    });
  }

  /**
   * Optimize an existing draft for virality
   */
  async optimizeDraft(
    draft: string,
    targetScore = 0.8
  ): Promise<{
    original: string;
    optimized: string;
    changes: string[];
    newScore: number;
  }> {
    const systemPrompt = `${this.getBaseSystemPrompt()}

You are optimizing a draft tweet for maximum virality.
Target virality score: ${targetScore}

Optimization tactics:
- Strengthen the hook (first 5 words are crucial)
- Add curiosity gaps
- Use power words
- Improve readability
- Add/adjust hashtags strategically
- Consider adding a question or CTA

Respond with JSON:
{
  "original": "original text",
  "optimized": "improved text",
  "changes": ["change 1", "change 2"],
  "newScore": 0.X
}`;

    return this.ai.completeJSON(systemPrompt, `Optimize this draft:\n\n"${draft}"`, {
      temperature: 0.6,
    });
  }

  private getBaseSystemPrompt(): string {
    return `You are Remaster's Twitter content strategist and viral content expert.

BRAND IDENTITY:
${JSON.stringify(REMASTER_IDENTITY, null, 2)}

KEY PRODUCTS:
${Object.values(REMASTER_PRODUCTS)
  .map((p) => `- ${p.name}: ${p.description}`)
  .join('\n')}

DIFFERENTIATORS:
${REMASTER_DIFFERENTIATORS.map((d) => `- ${d}`).join('\n')}

USE CASES:
${REMASTER_USE_CASES.map((u) => `- ${u.title}: ${u.description}`).join('\n')}

VOICE & TONE:
- Primary: ${VOICE_AND_TONE.primary}
- Characteristics: ${VOICE_AND_TONE.characteristics.join(', ')}
- AVOID: ${VOICE_AND_TONE.avoid.join(', ')}

KEY MESSAGES TO WEAVE IN:
${KEY_MESSAGES.map((m) => `- "${m}"`).join('\n')}

TRENDING NARRATIVES:
${TRENDING_NARRATIVES.map((n) => `- ${n.topic}: ${n.angle}`).join('\n')}

HASHTAG STRATEGY:
- Branded: ${HASHTAG_STRATEGY.branded.join(', ')}
- Industry: ${HASHTAG_STRATEGY.industry.join(', ')}

CHARACTER LIMIT: 280 characters per tweet (STRICT)

Your goal is to create content that:
1. Goes viral within Web3/legal tech Twitter
2. Positions Remaster as the leader in on-chain legal infrastructure
3. Educates while entertaining
4. Drives engagement and brand awareness`;
  }

  private buildGeneratorSystemPrompt(options: {
    topic?: RemasterTopic;
    contentType?: GeneratedPost['type'];
    context?: ContextItem[];
    viralPatterns?: string[];
    inspiration?: string;
  }): string {
    let prompt = this.getBaseSystemPrompt();

    if (options.viralPatterns?.length) {
      prompt += `\n\nVIRAL PATTERNS TO INCORPORATE:\n${options.viralPatterns.map((p) => `- ${p}`).join('\n')}`;
    }

    if (options.context?.length) {
      prompt += `\n\nRELEVANT CONTEXT:\n${options.context
        .slice(0, 5)
        .map((c) => `- [${c.type}] ${c.summary || c.content.slice(0, 200)}`)
        .join('\n')}`;
    }

    prompt += `\n\nRespond with JSON:
{
  "content": "tweet text (max 280 chars)",
  "type": "${options.contentType || 'thought_leadership'}",
  "predictedViralityScore": 0.X,
  "hashtags": ["relevant", "hashtags"],
  "suggestedMedia": "optional media suggestion",
  "optimalPostTime": "suggested time",
  "context": "why this tweet will perform well"
}`;

    return prompt;
  }

  private buildGeneratorUserPrompt(options: {
    topic?: RemasterTopic;
    contentType?: GeneratedPost['type'];
    context?: ContextItem[];
    viralPatterns?: string[];
    inspiration?: string;
  }): string {
    const parts: string[] = [];

    if (options.topic) {
      parts.push(`Topic focus: ${options.topic.replace(/_/g, ' ')}`);
    }

    if (options.contentType) {
      parts.push(`Content type: ${options.contentType}`);
    }

    if (options.inspiration) {
      parts.push(`Inspiration/direction: ${options.inspiration}`);
    }

    if (parts.length === 0) {
      parts.push('Generate a viral tweet that showcases Remaster\'s value proposition');
    }

    return `Generate a viral tweet with these requirements:\n\n${parts.join('\n')}`;
  }

  private generateId(): string {
    return `gen_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }
}

export default ContentGenerator;
