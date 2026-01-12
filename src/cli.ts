#!/usr/bin/env node
import { Command } from 'commander';
import * as dotenv from 'dotenv';
import * as fs from 'fs/promises';
import * as readline from 'readline';
import { RemasterTwitterAgent } from './agents/twitter-agent.js';
import type { AgentConfig, GeneratedPost } from './types/index.js';

// Load environment variables
dotenv.config();

/**
 * Remaster Twitter Agent CLI
 *
 * Command-line interface for interacting with the Twitter agent
 */

function getConfig(): AgentConfig {
  return {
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
      apiKey: process.env.AI_PROVIDER === 'openai'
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
}

function printPost(post: GeneratedPost, index?: number): void {
  const prefix = index !== undefined ? `[${index + 1}] ` : '';
  console.log(`\n${prefix}═══════════════════════════════════════════`);
  console.log(`Type: ${post.type} | Score: ${post.predictedViralityScore}`);
  console.log('───────────────────────────────────────────');
  console.log(post.content);
  if (post.threadParts?.length) {
    console.log('\n🧵 Thread:');
    post.threadParts.forEach((part, i) => {
      console.log(`  ${i + 1}. ${part}`);
    });
  }
  if (post.hashtags.length) {
    console.log(`\nHashtags: ${post.hashtags.join(' ')}`);
  }
  if (post.suggestedMedia) {
    console.log(`Media: ${post.suggestedMedia}`);
  }
  console.log(`Context: ${post.context}`);
  console.log('═══════════════════════════════════════════');
}

async function prompt(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

const program = new Command();

program
  .name('remaster-agent')
  .description('🚀 Remaster Twitter Agent - Generate viral Web3 legal content')
  .version('1.0.0');

// Generate command
program
  .command('generate')
  .description('Generate viral tweets')
  .option('-c, --count <number>', 'Number of posts to generate', '5')
  .option('-t, --type <type>', 'Content type (educational, meme, thread, etc.)')
  .option('--thread <topic>', 'Generate a thread on a specific topic')
  .option('--thread-length <number>', 'Thread length', '5')
  .option('-o, --output <file>', 'Save output to file')
  .action(async (options) => {
    console.log('\n🚀 Remaster Twitter Agent - Content Generator\n');

    const config = getConfig();
    const agent = new RemasterTwitterAgent(config);

    try {
      await agent.initialize();

      let posts: GeneratedPost[] = [];

      if (options.thread) {
        const thread = await agent.generateThread(
          options.thread,
          parseInt(options.threadLength)
        );
        posts = [thread];
      } else {
        posts = await agent.generatePosts(parseInt(options.count));
      }

      console.log(`\n✅ Generated ${posts.length} posts:\n`);
      posts.forEach((post, i) => printPost(post, i));

      if (options.output) {
        await fs.writeFile(options.output, JSON.stringify(posts, null, 2));
        console.log(`\n📁 Saved to ${options.output}`);
      }
    } catch (error) {
      console.error('❌ Error:', error);
      process.exit(1);
    }
  });

// Analyze command
program
  .command('analyze')
  .description('Analyze tweets and performance')
  .option('--performance', 'Analyze our recent performance')
  .option('--competitor <handle>', 'Analyze a competitor')
  .option('--tweet <text>', 'Analyze a specific tweet text')
  .action(async (options) => {
    console.log('\n📊 Remaster Twitter Agent - Analyzer\n');

    const config = getConfig();
    const agent = new RemasterTwitterAgent(config);

    try {
      await agent.initialize();

      if (options.performance) {
        const analysis = await agent.analyzePerformance();
        console.log('\n📈 Performance Analysis:');
        console.log(JSON.stringify(analysis, null, 2));
      }

      if (options.competitor) {
        const comparison = await agent.analyzeCompetitor(options.competitor);
        console.log('\n🔍 Competitor Analysis:');
        console.log(JSON.stringify(comparison, null, 2));
      }

      if (options.tweet) {
        const result = await agent.optimizeDraft(options.tweet);
        console.log('\n🔧 Tweet Analysis:');
        console.log(`Original: "${result.original}"`);
        console.log(`Optimized: "${result.optimized}"`);
        console.log(`Score: ${result.newScore}`);
        console.log(`Changes: ${result.changes.join(', ')}`);
      }
    } catch (error) {
      console.error('❌ Error:', error);
      process.exit(1);
    }
  });

// Ingest command
program
  .command('ingest')
  .description('Ingest content for context')
  .option('-u, --url <url>', 'Ingest a web page')
  .option('-f, --file <path>', 'Ingest a file')
  .option('-t, --text <text>', 'Ingest raw text')
  .option('--trends', 'Ingest current Web3 trends')
  .action(async (options) => {
    console.log('\n📥 Remaster Twitter Agent - Context Ingestion\n');

    const config = getConfig();
    const agent = new RemasterTwitterAgent(config);

    try {
      await agent.initialize();

      if (options.url) {
        await agent.ingestUrl(options.url);
      }

      if (options.text) {
        await agent.ingestText(options.text, 'cli-input');
      }

      if (options.trends) {
        await agent.ingestTrends();
      }

      const stats = agent.getContextStats();
      console.log('\n📚 Context Statistics:');
      console.log(`   Total items: ${stats.total}`);
      console.log(`   By type: ${JSON.stringify(stats.byType)}`);
      console.log(`   Avg relevance: ${stats.avgRelevance.toFixed(2)}`);
    } catch (error) {
      console.error('❌ Error:', error);
      process.exit(1);
    }
  });

// Calendar command
program
  .command('calendar')
  .description('Generate a content calendar')
  .option('-d, --days <number>', 'Number of days', '7')
  .option('-o, --output <file>', 'Save to file')
  .action(async (options) => {
    console.log('\n📅 Remaster Twitter Agent - Content Calendar\n');

    const config = getConfig();
    const agent = new RemasterTwitterAgent(config);

    try {
      await agent.initialize();

      const calendar = await agent.getContentCalendar(parseInt(options.days));

      console.log(`\n📅 ${options.days}-Day Content Calendar:\n`);
      calendar.forEach((day) => {
        console.log(`\nDay ${day.day}:`);
        day.posts.forEach((post) => {
          console.log(`  ${post.time} [${post.type}] ${post.hook.slice(0, 50)}...`);
        });
      });

      if (options.output) {
        await fs.writeFile(options.output, JSON.stringify(calendar, null, 2));
        console.log(`\n📁 Saved to ${options.output}`);
      }
    } catch (error) {
      console.error('❌ Error:', error);
      process.exit(1);
    }
  });

// Interactive mode
program
  .command('interactive')
  .alias('i')
  .description('Start interactive mode')
  .action(async () => {
    console.log('\n🚀 Remaster Twitter Agent - Interactive Mode\n');
    console.log('Commands: generate, thread, analyze, optimize, ingest, status, help, quit\n');

    const config = getConfig();
    const agent = new RemasterTwitterAgent(config);

    try {
      await agent.initialize();
      agent.printStatus();

      let running = true;

      while (running) {
        const input = await prompt('\n🤖 remaster> ');
        const [command, ...args] = input.trim().split(' ');

        switch (command.toLowerCase()) {
          case 'generate':
          case 'g': {
            const count = parseInt(args[0]) || 3;
            const posts = await agent.generatePosts(count);
            posts.forEach((post, i) => printPost(post, i));
            break;
          }

          case 'thread':
          case 't': {
            const topic = args.join(' ') || 'why Web3 needs legal infrastructure';
            const thread = await agent.generateThread(topic);
            printPost(thread);
            break;
          }

          case 'analyze':
          case 'a': {
            if (args[0]) {
              const result = await agent.optimizeDraft(args.join(' '));
              console.log(`\nOriginal: "${result.original}"`);
              console.log(`Optimized: "${result.optimized}"`);
              console.log(`Score: ${result.newScore}`);
            } else {
              await agent.analyzePerformance();
            }
            break;
          }

          case 'optimize':
          case 'o': {
            const draft = args.join(' ');
            if (!draft) {
              console.log('Usage: optimize <tweet text>');
              break;
            }
            const result = await agent.optimizeDraft(draft);
            console.log(`\n✨ Optimized: "${result.optimized}"`);
            console.log(`Score: ${result.newScore}`);
            break;
          }

          case 'ingest':
          case 'in': {
            const url = args[0];
            if (!url) {
              console.log('Usage: ingest <url>');
              break;
            }
            await agent.ingestUrl(url);
            break;
          }

          case 'status':
          case 's':
            agent.printStatus();
            break;

          case 'queue':
          case 'q': {
            const queue = agent.getQueue();
            if (queue.length === 0) {
              console.log('Queue is empty');
            } else {
              console.log(`\n📋 Queue (${queue.length} posts):`);
              queue.forEach((post, i) => {
                console.log(`  ${i + 1}. [${post.type}] ${post.content.slice(0, 50)}... (${post.predictedViralityScore})`);
              });
            }
            break;
          }

          case 'help':
          case 'h':
            console.log(`
Available commands:
  generate [n]     - Generate n viral posts (default: 3)
  thread <topic>   - Generate a thread on a topic
  analyze [text]   - Analyze performance or a specific tweet
  optimize <text>  - Optimize a draft tweet
  ingest <url>     - Ingest a URL for context
  status           - Show agent status
  queue            - Show generated post queue
  help             - Show this help
  quit             - Exit interactive mode
            `);
            break;

          case 'quit':
          case 'exit':
          case 'q':
            running = false;
            console.log('\n👋 Goodbye!\n');
            break;

          case '':
            break;

          default:
            console.log(`Unknown command: ${command}. Type 'help' for available commands.`);
        }
      }
    } catch (error) {
      console.error('❌ Error:', error);
      process.exit(1);
    }
  });

// Status command
program
  .command('status')
  .description('Show agent status')
  .action(async () => {
    const config = getConfig();
    const agent = new RemasterTwitterAgent(config);

    try {
      await agent.initialize();
      agent.printStatus();
    } catch (error) {
      console.error('❌ Error:', error);
      process.exit(1);
    }
  });

program.parse();
