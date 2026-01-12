# 🚀 Remaster Twitter Agent

AI-powered Twitter content generation and analysis for [Remaster.io](https://remaster.io) - the leading platform for enforceable legal infrastructure in Web3.

## Overview

This agent helps Remaster create viral Twitter content by:
- **Analyzing** high-performing posts to extract viral patterns
- **Generating** on-brand content optimized for engagement
- **Ingesting** relevant context from web pages, competitors, and trends
- **Optimizing** draft tweets for maximum virality
- **Scheduling** content with an intelligent calendar system

## 🎯 Features

### Content Generation
- Single viral tweets with predicted virality scores
- Twitter threads with narrative structure
- Engagement posts (polls, questions, challenges)
- Announcement formatting for news
- Meme/humor content generation
- Multiple variations for A/B testing

### Analysis & Optimization
- Viral pattern extraction from successful posts
- Competitor content analysis
- Draft optimization with specific suggestions
- Engagement timing analysis
- Hashtag strategy recommendations

### Context Management
- Web page ingestion and summarization
- Tweet collection and analysis
- Trend monitoring and incorporation
- Competitor intelligence gathering
- Persistent context storage

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/lazaruseth/legal-ai-test.git
cd legal-ai-test

# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Configure your API keys (see Configuration section)
nano .env

# Build the project
npm run build
```

## ⚙️ Configuration

Create a `.env` file with the following variables:

```env
# AI Provider (required)
ANTHROPIC_API_KEY=your_anthropic_key
# OR
OPENAI_API_KEY=your_openai_key
AI_PROVIDER=openai

# Twitter API (optional - required for posting/fetching)
TWITTER_API_KEY=your_key
TWITTER_API_SECRET=your_secret
TWITTER_ACCESS_TOKEN=your_token
TWITTER_ACCESS_SECRET=your_secret
TWITTER_BEARER_TOKEN=your_bearer

# Agent Settings
AI_MODEL=claude-sonnet-4-20250514
MAX_POSTS_PER_DAY=10
VIRALITY_THRESHOLD=0.7
```

## 🚀 Usage

### Quick Start

```bash
# Run the demo
npm run dev

# Start interactive mode
npm run agent interactive
```

### CLI Commands

```bash
# Generate viral posts
npm run agent generate --count 5

# Generate a thread
npm run agent generate --thread "Why Web3 needs legal infrastructure"

# Analyze performance
npm run agent analyze --performance

# Analyze a competitor
npm run agent analyze --competitor "competitor_handle"

# Optimize a draft tweet
npm run agent analyze --tweet "Your draft tweet here"

# Ingest content
npm run agent ingest --url "https://example.com/article"
npm run agent ingest --trends

# Generate content calendar
npm run agent calendar --days 7

# Check status
npm run agent status
```

### Interactive Mode

```bash
npm run agent interactive
# or
npm run agent i
```

Commands in interactive mode:
- `generate [n]` - Generate n posts (default: 3)
- `thread <topic>` - Generate a thread
- `analyze [text]` - Analyze performance or a tweet
- `optimize <text>` - Optimize a draft
- `ingest <url>` - Ingest a URL
- `status` - Show agent status
- `queue` - Show generated posts
- `help` - Show commands
- `quit` - Exit

### Programmatic Usage

```typescript
import { RemasterTwitterAgent } from 'remaster-twitter-agent';

const agent = new RemasterTwitterAgent(config);
await agent.initialize();

// Generate viral posts
const posts = await agent.generatePosts(5);

// Generate a thread
const thread = await agent.generateThread('Web3 legal infrastructure');

// Analyze and optimize
const optimized = await agent.optimizeDraft('Your draft tweet');

// Ingest context
await agent.ingestUrl('https://remaster.io/blog/article');
```

## 📁 Project Structure

```
├── src/
│   ├── agents/
│   │   ├── twitter-agent.ts    # Main orchestrator
│   │   ├── post-analyzer.ts    # Analysis capabilities
│   │   └── content-generator.ts # Content generation
│   ├── services/
│   │   ├── twitter-client.ts   # Twitter API wrapper
│   │   ├── ai-client.ts        # AI provider abstraction
│   │   └── context-ingestion.ts # Context management
│   ├── knowledge/
│   │   ├── remaster-base.ts    # Brand knowledge base
│   │   └── viral-prompts.ts    # Viral content templates
│   ├── types/
│   │   └── index.ts            # TypeScript definitions
│   ├── cli.ts                  # CLI interface
│   └── index.ts                # Main exports
├── data/                       # Persisted context storage
├── .env.example                # Environment template
├── package.json
└── tsconfig.json
```

## 🎨 Brand Voice

The agent is configured with Remaster's brand voice:
- **Authoritative yet accessible**
- **Educational without being condescending**
- **Innovative without being hype-driven**
- **Professional but not corporate-stuffy**

### Key Messages
- Legal infrastructure that works at blockchain speed
- Making IP protection native to Web3
- Where smart contracts meet smart legal
- Bringing Fortune 500 confidence to decentralized commerce

## 📊 Content Strategy

The agent follows a content pillar strategy:

| Pillar | Weight | Examples |
|--------|--------|----------|
| Education | 30% | Explainers, tutorials, best practices |
| Thought Leadership | 25% | Predictions, hot takes, vision posts |
| Product/Announcements | 20% | Launches, partnerships, milestones |
| Community Engagement | 15% | Highlights, Q&A, discussions |
| Industry Commentary | 10% | News reactions, analysis |

## 🔒 Safety Features

- **Dry run mode** - Test posts without publishing
- **Virality threshold** - Only suggest high-scoring content
- **Brand guidelines** - Built-in voice and tone enforcement
- **Rate limiting** - Respects Twitter API limits
- **No sensitive data** - Never commits credentials

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🔗 Links

- [Remaster.io](https://remaster.io)
- [Twitter](https://twitter.com/reabormarket)
- [Documentation](https://docs.remaster.io)

---

Built with ❤️ for the Web3 legal revolution
