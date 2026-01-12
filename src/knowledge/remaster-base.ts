/**
 * Remaster.io Core Knowledge Base
 *
 * This module contains the foundational knowledge about Remaster.io
 * that the Twitter agent uses to generate contextually relevant content.
 */

export const REMASTER_IDENTITY = {
  name: 'Remaster',
  tagline: 'Enforceable Legal Infrastructure for Digital Assets',
  website: 'https://remaster.io',
  twitter: '@reabormarket',

  mission: `Making Web3 accessible for everyone by providing enforceable legal
infrastructure that enables frictionless on-chain commerce while protecting
all stakeholders.`,

  vision: `A world where large Fortune 500 companies can safely engage with
blockchain technology, elevating the entire Web3 industry through proper
legal guardrails and IP protection.`,

  coreValue: `Transforming Web2 consumers into Web3 owners through secure,
legally-backed digital asset infrastructure.`,
};

export const REMASTER_PRODUCTS = {
  onChainLegalProtocol: {
    name: 'On-Chain Legal Protocol',
    description: `First-of-its-kind proprietary technology that makes legal
contracts available and 'smart' on the blockchain.`,
    features: [
      'Enforceable signing process',
      'Legal guardrails for asset protection',
      'Smart contract integration',
      'Automatic rights management',
    ],
  },

  ipProtection: {
    name: 'IP Protection Suite',
    description: `Comprehensive intellectual property protection for brands
entering the Web3 space.`,
    features: [
      'On-chain IP registration',
      'Automated licensing enforcement',
      'Brand safety protocols',
      'Usage tracking and reporting',
    ],
  },

  nftLicensing: {
    name: 'NFT Licensing Framework',
    description: `Enable NFT holders to exercise their rights and access
licensing deals with full legal backing.`,
    features: [
      'Holder rights management',
      'Licensing deal facilitation',
      'Revenue sharing automation',
      'Legal compliance verification',
    ],
  },
};

export const REMASTER_USE_CASES = [
  {
    title: 'Fortune 500 Web3 Entry',
    description: 'Large enterprises can safely bring their brands and IP into Web3',
    benefit: 'Risk mitigation and legal compliance',
  },
  {
    title: 'Creator Economy Protection',
    description: 'Artists and creators can protect their digital works on-chain',
    benefit: 'Ownership verification and royalty enforcement',
  },
  {
    title: 'NFT Collection Licensing',
    description: 'NFT projects can offer real utility through licensing rights',
    benefit: 'Increased NFT value through genuine utility',
  },
  {
    title: 'Brand Collaboration',
    description: 'Brands can collaborate with Web3 projects with legal clarity',
    benefit: 'Safe partnerships with clear IP boundaries',
  },
  {
    title: 'Digital Commerce',
    description: 'E-commerce transactions with on-chain legal backing',
    benefit: 'Consumer protection in decentralized markets',
  },
];

export const REMASTER_DIFFERENTIATORS = [
  'First mover in on-chain legal infrastructure',
  'Proprietary smart legal contract technology',
  'Bridges Web2 brand safety with Web3 innovation',
  'Enterprise-grade compliance and security',
  'Proven partnerships with major brands',
  'Transforms NFTs from speculative to utility-driven',
];

export const TARGET_AUDIENCES = {
  primary: [
    'Fortune 500 executives exploring Web3',
    'Brand managers responsible for IP',
    'NFT project founders',
    'Web3 developers and builders',
    'Legal professionals in tech',
  ],
  secondary: [
    'Crypto enthusiasts and investors',
    'Digital artists and creators',
    'NFT collectors seeking utility',
    'Tech journalists and analysts',
    'Venture capitalists in Web3',
  ],
};

export const VOICE_AND_TONE = {
  primary: 'Authoritative yet accessible',
  characteristics: [
    'Confident without being arrogant',
    'Educational without being condescending',
    'Innovative without being hype-driven',
    'Professional but not corporate-stuffy',
    'Visionary while remaining practical',
  ],
  avoid: [
    'Moon/lambo language',
    'Excessive emojis',
    'FUD or negativity about competitors',
    'Overly technical jargon',
    'Empty hype without substance',
  ],
};

export const KEY_MESSAGES = [
  'Legal infrastructure that works at blockchain speed',
  'Making IP protection native to Web3',
  'Where smart contracts meet smart legal',
  'Bringing Fortune 500 confidence to decentralized commerce',
  'Your IP, your rules, on-chain',
  'The missing legal layer for Web3',
  'From speculation to real utility',
  'Enterprise-ready blockchain commerce',
];

export const TRENDING_NARRATIVES = [
  {
    topic: 'RWA (Real World Assets)',
    angle: 'Remaster provides the legal backbone for tokenized real-world assets',
  },
  {
    topic: 'Institutional Adoption',
    angle: 'Fortune 500s need legal clarity before entering Web3 - Remaster provides it',
  },
  {
    topic: 'NFT Utility',
    angle: 'Moving beyond JPEGs to real rights and licensing through Remaster',
  },
  {
    topic: 'Regulatory Clarity',
    angle: 'Proactive legal infrastructure prevents regulatory headaches',
  },
  {
    topic: 'Creator Economy',
    angle: 'Empowering creators with enforceable ownership rights',
  },
];

export const HASHTAG_STRATEGY = {
  branded: ['#Remaster', '#OnChainLegal', '#Web3Legal'],
  industry: ['#Web3', '#NFT', '#Blockchain', '#DeFi', '#CryptoLaw'],
  trending: ['#RWA', '#Tokenization', '#DigitalOwnership', '#CreatorEconomy'],
  engagement: ['#WAGMI', '#BuildInPublic', '#Web3Community'],
};

export const COMPETITOR_LANDSCAPE = {
  categories: [
    'Traditional legal tech (slow, Web2-focused)',
    'Smart contract platforms (no legal enforceability)',
    'NFT marketplaces (trading focus, not rights)',
  ],
  remasterAdvantage: `Remaster uniquely bridges the gap between legal
enforceability and blockchain efficiency, something no competitor offers.`,
};

export const CONTENT_PILLARS = [
  {
    pillar: 'Education',
    weight: 0.3,
    examples: [
      'Explainers on on-chain legal concepts',
      'Web3 legal best practices',
      'IP protection tutorials',
    ],
  },
  {
    pillar: 'Thought Leadership',
    weight: 0.25,
    examples: [
      'Industry predictions',
      'Hot takes on Web3 legal news',
      'Vision posts from leadership',
    ],
  },
  {
    pillar: 'Product/Announcements',
    weight: 0.2,
    examples: [
      'Feature launches',
      'Partnership announcements',
      'Milestone celebrations',
    ],
  },
  {
    pillar: 'Community Engagement',
    weight: 0.15,
    examples: [
      'Community highlights',
      'Q&A sessions',
      'Polls and discussions',
    ],
  },
  {
    pillar: 'Industry Commentary',
    weight: 0.1,
    examples: [
      'News reactions',
      'Trend analysis',
      'Market commentary',
    ],
  },
];
