/**
 * Viral Content Prompts & Templates
 *
 * Proven formats and templates for high-engagement Twitter content
 * Tailored for Remaster.io and Web3 legal infrastructure messaging
 */

export const VIRAL_HOOKS = {
  curiosity: [
    'Most people don\'t realize...',
    'Here\'s what nobody tells you about...',
    'The truth about [X] that VCs don\'t want you to know:',
    'I spent [X time] studying [topic]. Here\'s what I learned:',
    'Unpopular opinion:',
    'Hot take:',
    'This is going to be controversial, but...',
    'Stop scrolling. This is important.',
    'If you\'re building in Web3, read this:',
    'The biggest mistake I see in Web3:',
  ],

  authority: [
    'After [X] years in [field], here\'s what I know:',
    'We\'ve helped [X] companies with [Y]. The pattern is clear:',
    'The data is in:',
    'Here\'s what separates [good] from [great]:',
    'Working with Fortune 500s taught me this:',
  ],

  urgency: [
    'This changes everything for [X]:',
    'Breaking:',
    'The [industry] is about to change forever. Here\'s why:',
    '[Year] will be the year of [X]. Here\'s proof:',
    'If you\'re not paying attention to [X], you\'re missing out.',
  ],

  relatability: [
    'Remember when [old thing]? Now [new thing].',
    'POV: You\'re a [persona] and [situation]',
    '[X] founders: "We need [thing]" Also [X] founders: [irony]',
    'The [industry] starter pack:',
    'Tell me you\'re in [industry] without telling me you\'re in [industry]',
  ],

  value: [
    'Free resource alert:',
    'Save this for later:',
    'Bookmark this thread:',
    '[Number] things I wish I knew before [action]:',
    'Here\'s a framework that will save you [time/money]:',
  ],
};

export const THREAD_STRUCTURES = {
  educational: {
    name: 'Educational Thread',
    structure: [
      '🧵 Hook + "A thread:"',
      'Context/Problem statement',
      'Key insight #1',
      'Key insight #2',
      'Key insight #3',
      'Real-world example',
      'Summary + CTA',
    ],
    example: `1/ Most Web3 projects fail for one reason:

They build technology without legal infrastructure.

Here\'s why that\'s a $100B problem (and how to fix it) 🧵`,
  },

  story: {
    name: 'Story Thread',
    structure: [
      'Hook with tension',
      'Setting the scene',
      'The challenge',
      'The turning point',
      'The resolution',
      'The lesson',
      'How to apply it',
    ],
    example: `1/ In 2023, a Fortune 500 wanted to launch NFTs.

They had everything: budget, audience, product.

But they couldn\'t launch for 6 months.

Here\'s why (and how we solved it):`,
  },

  listicle: {
    name: 'Listicle Thread',
    structure: [
      'Hook: "[Number] [things] every [persona] needs to know"',
      'Item 1 (strongest)',
      'Item 2',
      'Item 3',
      'Item 4',
      'Item 5 (second strongest)',
      'Summary + engagement CTA',
    ],
    example: `1/ 7 legal mistakes that killed promising NFT projects:

(And how to avoid them)

Thread 🧵`,
  },

  contrarian: {
    name: 'Contrarian Take Thread',
    structure: [
      'Controversial statement',
      'Acknowledge popular view',
      'Present evidence against it',
      'Your alternative view',
      'Supporting data/examples',
      'What this means for reader',
      'Invitation to discuss',
    ],
    example: `1/ Hot take: "Code is law" is the worst thing to happen to Web3.

Here\'s why real lawyers are Web3\'s missing piece:`,
  },
};

export const ENGAGEMENT_FORMATS = {
  poll: {
    format: 'Question + 4 options',
    bestPractices: [
      'Ask genuinely debatable questions',
      'Keep options mutually exclusive',
      'Include "See results" for lurkers',
      'Follow up with your take',
    ],
    examples: [
      'What\'s the biggest barrier to enterprise Web3 adoption?',
      'Which will matter most for NFTs in 2024?',
      'How do you feel about on-chain licensing?',
    ],
  },

  question: {
    format: 'Open-ended question',
    bestPractices: [
      'Ask questions your audience can show expertise answering',
      'Be specific enough to get quality responses',
      'Engage with replies',
    ],
    examples: [
      'What\'s the most underrated aspect of Web3 legal infrastructure?',
      'If you could solve one IP problem in Web3, what would it be?',
      'What\'s stopping your company from going on-chain?',
    ],
  },

  challenge: {
    format: 'Dare/challenge the audience',
    bestPractices: [
      'Make it achievable',
      'Tie to your expertise',
      'Offer to engage with responses',
    ],
    examples: [
      'Try explaining your NFT\'s licensing terms in one tweet. I\'ll wait.',
      'Show me a Web3 project with bulletproof IP protection. I\'ll highlight the best ones.',
    ],
  },
};

export const CONTENT_FORMULAS = {
  aida: {
    name: 'AIDA (Attention, Interest, Desire, Action)',
    template: `[Attention-grabbing statement]
[Build interest with specifics]
[Create desire with benefits]
[Clear call to action]`,
  },

  pas: {
    name: 'PAS (Problem, Agitate, Solution)',
    template: `[State the problem]
[Emphasize why it\'s painful]
[Present your solution]`,
  },

  bab: {
    name: 'BAB (Before, After, Bridge)',
    template: `Before: [Current painful state]
After: [Desired outcome]
Bridge: [How to get there]`,
  },

  four_cs: {
    name: '4 Cs (Clear, Concise, Compelling, Credible)',
    checklist: [
      'Clear: Is the message immediately understandable?',
      'Concise: Can any words be removed?',
      'Compelling: Would I stop scrolling for this?',
      'Credible: Does this sound authentic?',
    ],
  },
};

export const REMASTER_SPECIFIC_ANGLES = {
  enterprise: [
    'Fortune 500s are ready for Web3. They just need legal clarity.',
    'The enterprise question isn\'t "if" Web3, it\'s "how safely."',
    'Corporate lawyers aren\'t the enemy of Web3—they\'re the key.',
  ],

  creator: [
    'Your art deserves real legal protection, not just blockchain timestamps.',
    'Ownership isn\'t just a wallet address. It\'s enforceable rights.',
    'Smart contracts are great. Smart legal contracts are better.',
  ],

  builder: [
    'Building without legal infrastructure is building on sand.',
    'The best dApps will be legally compliant dApps.',
    'Token engineering meets legal engineering.',
  ],

  investor: [
    'Legal risk is the hidden debt in most Web3 portfolios.',
    'Due diligence in Web3 must include legal infrastructure.',
    'The projects that survive will be the ones with legal clarity.',
  ],

  nft: [
    'NFT utility means nothing without legal enforceability.',
    'License to use ≠ ownership rights. Know the difference.',
    'The NFT 2.0 era is about real rights, not just JPEGs.',
  ],
};

export const POWER_WORDS = {
  urgency: ['now', 'today', 'immediately', 'urgent', 'deadline', 'limited', 'finally'],
  exclusivity: ['secret', 'insider', 'exclusive', 'private', 'invitation-only', 'elite'],
  trust: ['proven', 'guaranteed', 'certified', 'official', 'authentic', 'verified'],
  value: ['free', 'bonus', 'save', 'discount', 'valuable', 'essential', 'must-have'],
  emotion: ['surprising', 'remarkable', 'incredible', 'powerful', 'revolutionary', 'game-changing'],
  curiosity: ['discover', 'reveal', 'unlock', 'hidden', 'little-known', 'overlooked'],
};

export const TIMING_INSIGHTS = {
  bestTimes: {
    general: ['9:00 AM', '12:00 PM', '3:00 PM', '6:00 PM'],
    b2b: ['7:00 AM', '9:00 AM', '12:00 PM'],
    crypto: ['Throughout the day', 'Global audience = always active'],
  },
  bestDays: {
    general: ['Tuesday', 'Wednesday', 'Thursday'],
    crypto: ['All days', 'Weekends often better for retail'],
  },
  avoid: [
    'Major holidays',
    'Breaking news moments (unless commenting)',
    'Late night in target timezone',
  ],
};

export const HASHTAG_RULES = {
  maxHashtags: 2,
  placement: 'End of tweet or woven naturally',
  priorities: [
    'Use branded hashtag (#Remaster) selectively',
    'Match trending hashtags when relevant',
    'Industry hashtags for discoverability',
  ],
  avoid: [
    'Hashtag stuffing',
    'Irrelevant trending hashtags',
    'Generic hashtags (#success, #motivation)',
  ],
};
