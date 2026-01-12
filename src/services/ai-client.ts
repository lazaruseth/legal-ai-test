import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import type { AgentConfig } from '../types/index.js';

/**
 * AI Client Service
 *
 * Provides a unified interface for AI completions
 * Supports both Anthropic Claude and OpenAI GPT models
 */
export class AIClient {
  private anthropic: Anthropic | null = null;
  private openai: OpenAI | null = null;
  private provider: 'anthropic' | 'openai';
  private model: string;

  constructor(config: AgentConfig['ai']) {
    this.provider = config.provider;
    this.model = config.model;

    if (config.provider === 'anthropic') {
      this.anthropic = new Anthropic({ apiKey: config.apiKey });
    } else {
      this.openai = new OpenAI({ apiKey: config.apiKey });
    }
  }

  /**
   * Generate a completion from the AI model
   */
  async complete(
    systemPrompt: string,
    userPrompt: string,
    options: {
      temperature?: number;
      maxTokens?: number;
    } = {}
  ): Promise<string> {
    const { temperature = 0.7, maxTokens = 2000 } = options;

    if (this.provider === 'anthropic' && this.anthropic) {
      return this.completeWithAnthropic(systemPrompt, userPrompt, temperature, maxTokens);
    } else if (this.openai) {
      return this.completeWithOpenAI(systemPrompt, userPrompt, temperature, maxTokens);
    }

    throw new Error('No AI client configured');
  }

  /**
   * Generate structured JSON output
   */
  async completeJSON<T>(
    systemPrompt: string,
    userPrompt: string,
    options: {
      temperature?: number;
      maxTokens?: number;
    } = {}
  ): Promise<T> {
    const jsonSystemPrompt = `${systemPrompt}

IMPORTANT: You must respond with valid JSON only. No markdown, no explanation, just the JSON object.`;

    const response = await this.complete(jsonSystemPrompt, userPrompt, options);

    // Extract JSON from response (handles cases where model adds markdown)
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to extract JSON from response');
    }

    try {
      return JSON.parse(jsonMatch[0]) as T;
    } catch (error) {
      console.error('Failed to parse JSON:', response);
      throw new Error('Invalid JSON response from AI');
    }
  }

  /**
   * Generate multiple completions for variety
   */
  async completeMultiple(
    systemPrompt: string,
    userPrompt: string,
    count: number,
    options: {
      temperature?: number;
      maxTokens?: number;
    } = {}
  ): Promise<string[]> {
    // Use higher temperature for variety
    const tempOptions = { ...options, temperature: Math.max(options.temperature || 0.8, 0.8) };

    const promises = Array.from({ length: count }, () =>
      this.complete(systemPrompt, userPrompt, tempOptions)
    );

    return Promise.all(promises);
  }

  private async completeWithAnthropic(
    systemPrompt: string,
    userPrompt: string,
    temperature: number,
    maxTokens: number
  ): Promise<string> {
    const response = await this.anthropic!.messages.create({
      model: this.model,
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const textContent = response.content.find((c) => c.type === 'text');
    if (!textContent || textContent.type !== 'text') {
      throw new Error('No text content in response');
    }

    return textContent.text;
  }

  private async completeWithOpenAI(
    systemPrompt: string,
    userPrompt: string,
    temperature: number,
    maxTokens: number
  ): Promise<string> {
    const response = await this.openai!.chat.completions.create({
      model: this.model,
      temperature,
      max_tokens: maxTokens,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No content in response');
    }

    return content;
  }
}

export default AIClient;
