export interface HomeArticle {
  id: string;
  slug: string;
  title: string;
  deck?: string;
  author: string;
  authorRole?: string;
  authorSlug?: string;
  category: string;
  image?: string;
  timeAgo?: string;
  viewsLabel?: string;
  badge?: string;
}

export const BREAKING_NEWS_MOCK: HomeArticle[] = [
  {
    id: "brk-1",
    slug: "january-cheapest-travel-month",
    title: "January Is Usually The Cheapest Travel Month—But Don't Expect The Same...",
    timeAgo: "17 hours ago",
    author: "Forbes Staff",
    category: "Lifestyle",
  },
  {
    id: "brk-2",
    slug: "christmas-star-2026-star-of-bethlehem",
    title: "Christmas Star 2026: When To See The 'Star Of Bethlehem' This Weekend",
    timeAgo: "23 hours ago",
    author: "Jamie Carter",
    category: "Innovation",
  },
  {
    id: "brk-3",
    slug: "major-corporate-ruling-markets-react",
    title: "Federal Regulators Signal Major Shift In Cross-Border Antitrust Policy",
    timeAgo: "+1 day ago",
    author: "Alison Durkee",
    category: "Business",
  },
  {
    id: "brk-4",
    slug: "consumer-sentiment-grows-holiday-discounts",
    title: "Consumer Sentiment Grows Amid Holiday Discounts—As New Year Economic Concer...",
    timeAgo: "+1 day ago",
    author: "Derek Saul",
    category: "Money",
  },
  {
    id: "brk-5",
    slug: "global-ai-chip-supply-outlook-2027",
    title: "Global AI Chip Makers Forecast Record Capital Spending Heading Into 2027",
    timeAgo: "+1 day ago",
    author: "Richard Nieva",
    category: "Innovation",
  },
  {
    id: "brk-6",
    slug: "central-banks-rate-path-analysis",
    title: "Central Banks Weigh Slower Rate Cuts As Services Inflation Proves Sticky",
    timeAgo: "+2 days ago",
    author: "Hank Tucker",
    category: "Money",
  },
];

export const COVER_STORY_MOCK: HomeArticle = {
  id: "cover-1",
  slug: "central-groups-tos-chirathivat-thai-retail-giant-new-look",
  title: "Central Group's Tos Chirathivat Gives Thai Retail Giant A New Look",
  deck: "After a decade and a half scooping up European retailing icons, the executive chairman and CEO is shopping for growth closer to home.",
  author: "Phisanu Phromchanya",
  authorRole: "Forbes Staff",
  authorSlug: "phisanu-phromchanya",
  category: "Billionaires",
  badge: "COVER STORY",
  image:
    "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=85",
};

export const HERO_SUB_STORIES_MOCK: HomeArticle[] = [
  {
    id: "hero-sub-1",
    slug: "indonesia-50-richest-tycoons-wealth",
    title: "Forbes Indonesia's 50 Richest 2026: Tycoons' Wealth Plunges 42% To $178 Billion In A Volatile Year",
    deck: "A total of 35 listees are less wealthy than a year ago.",
    author: "Jane Ho",
    authorRole: "Forbes Staff",
    category: "Billionaires",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "hero-sub-2",
    slug: "asia-ai-infrastructure-boom-2026",
    title: "How Sovereign Wealth Funds Are Financing The Next Wave Of AI Data Centers Across Asia",
    deck: "Billions in new commitments are reshaping regional energy and semiconductor supply chains.",
    author: "Zinnia Lee",
    authorRole: "Forbes Staff",
    category: "Innovation",
    image:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80",
  },
];

export const NEW_FOR_YOU_MOCK: HomeArticle[] = [
  {
    id: "nfy-1",
    slug: "ray-gunn-audience-score-record",
    title: "'Ray Gunn' Sets New Audience Score Record For Animated Features",
    author: "Paul Tassi",
    authorRole: "Senior Contributor",
    category: "Lifestyle",
    image:
      "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "nfy-2",
    slug: "sports-franchise-valuations-record-high",
    title: "Major League Franchise Valuations Surge Past $4 Billion On Streaming Rights",
    author: "Mike Ozanian",
    authorRole: "Senior Contributor",
    category: "Business",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "nfy-3",
    slug: "ev-battery-breakthrough-solid-state",
    title: "Solid-State EV Battery Makers Near Commercial Production Milestone",
    author: "Alan Ohnsman",
    authorRole: "Forbes Staff",
    category: "Innovation",
    image:
      "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "nfy-4",
    slug: "retirement-tax-strategies-2027",
    title: "5 Year-End Retirement Tax Moves High Earners Should Consider Now",
    author: "Kelly Phillips Erb",
    authorRole: "Forbes Staff",
    category: "Money",
    image:
      "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "nfy-5",
    slug: "luxury-aviation-demand-peaks",
    title: "Private Jet Makers Report Record Backlogs Heading Into The New Year",
    author: "Doug Gollan",
    authorRole: "Contributor",
    category: "Lifestyle",
    image:
      "https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=300&q=80",
  },
  {
    id: "nfy-6",
    slug: "enterprise-ai-agents-productivity",
    title: "Why Fortune 500 CIOs Are Shifting Budgets Toward Autonomous AI Agents",
    author: "Rashi Shrivastava",
    authorRole: "Forbes Staff",
    category: "Innovation",
    image:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=300&q=80",
  },
];

export const TRENDING_MOCK: HomeArticle[] = [
  {
    id: "tr-1",
    slug: "5-award-winning-scotch-whiskies",
    title: "5 Award-Winning Scotch Whiskies And Their Upgrades",
    viewsLabel: "1.1K views in the past hour",
    author: "Brad Japhe",
    authorRole: "Contributor",
    category: "Lifestyle",
  },
  {
    id: "tr-2",
    slug: "education-department-student-loan-rules",
    title: "Education Department Announces Major Revamp Of Student Loan Rules",
    viewsLabel: "606 views in the past hour",
    author: "Adam S. Minsky",
    authorRole: "Senior Contributor",
    category: "Money",
  },
  {
    id: "tr-3",
    slug: "worlds-best-tequila-san-francisco-2026",
    title: "The World's Best Tequila—According To The 2026 San Francisco World Spirits Competition",
    viewsLabel: "591 views in the past hour",
    author: "Joseph Micallef",
    authorRole: "Contributor",
    category: "Lifestyle",
  },
  {
    id: "tr-4",
    slug: "5-award-winning-indian-single-malts",
    title: "5 Award-Winning Indian Single Malts Cheaper Than Macallan 12 Sherry Oak",
    viewsLabel: "542 views in the past hour",
    author: "Joseph Micallef",
    authorRole: "Contributor",
    category: "Lifestyle",
  },
  {
    id: "tr-5",
    slug: "us-army-air-force-adopting-new-helmets",
    title: "The U.S. Army And The U.S. Air Force Are Each Adopting New Helmets",
    author: "Peter Suciu",
    authorRole: "Contributor",
    category: "Business",
  },
  {
    id: "tr-6",
    slug: "6-trends-shape-cruise-travel-2027",
    title: "These 6 Trends Will Shape Cruise Travel In 2027",
    author: "David Nikel",
    authorRole: "Contributor",
    category: "Lifestyle",
  },
  {
    id: "tr-7",
    slug: "northern-lights-alert-20-states-aurora",
    title: "Northern Lights Alert: 20 States May See Aurora This Solstice Weekend",
    author: "Jamie Carter",
    authorRole: "Contributor",
    category: "Innovation",
  },
];

export const EDITORS_PICKS_MOCK: HomeArticle[] = [
  {
    id: "ep-1",
    slug: "inside-the-new-era-of-quantum-computing",
    title: "Inside The Commercial Race To Make Quantum Computing Practical",
    author: "Alex Knapp",
    authorRole: "Forbes Staff",
    category: "Innovation",
  },
  {
    id: "ep-2",
    slug: "how-family-offices-are-rebalancing-2027",
    title: "How Billionaire Family Offices Are Rebalancing Portfolios For 2027",
    author: "Kerry A. Dolan",
    authorRole: "Assistant Managing Editor",
    category: "Billionaires",
  },
  {
    id: "ep-3",
    slug: "the-quiet-boom-in-nuclear-microreactors",
    title: "The Quiet Boom In Nuclear Microreactors Powering Tech Campuses",
    author: "Christopher Helman",
    authorRole: "Forbes Staff",
    category: "Business",
  },
  {
    id: "ep-4",
    slug: "why-midsize-companies-win-talent-war",
    title: "Why Midsize Companies Are Winning The Executive Talent War",
    author: "Jena McGregor",
    authorRole: "Senior Editor",
    category: "Leadership",
  },
  {
    id: "ep-5",
    slug: "global-housing-affordability-index",
    title: "Where Home Prices Are Cooling Fastest Across Major Metro Markets",
    author: "Samantha Sharf",
    authorRole: "Senior Editor",
    category: "Real Estate",
  },
  {
    id: "ep-6",
    slug: "next-generation-biotech-founders",
    title: "Meet The Biotech Founders Using Generative Models To Design New Drugs",
    author: "Katie Jennings",
    authorRole: "Forbes Staff",
    category: "Health",
  },
  {
    id: "ep-7",
    slug: "luxury-hospitality-reimagined-2027",
    title: "How Ultra-Luxury Resorts Are Reinventing Wellness Tourism",
    author: "Larry Olmsted",
    authorRole: "Senior Contributor",
    category: "Lifestyle",
  },
];

export const FEATURED_CAROUSEL_MOCK: HomeArticle[] = [
  {
    id: "feat-1",
    slug: "southeast-asia-manufacturing-corridor",
    title: "How Southeast Asia's Industrial Magnates Are Capturing Global Supply Chains",
    author: "Anuradha Raghunathan",
    authorRole: "Forbes Staff",
    category: "Billionaires",
    image:
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "feat-2",
    slug: "reliance-renewable-energy-expansion",
    title: "Indian Billionaire Mukesh Ambani's Reliance Accelerates $10 Billion Green Energy Pivot",
    author: "Naazneen Karmali",
    authorRole: "Asia Wealth Editor",
    category: "Billionaires",
    image:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "feat-3",
    slug: "motherson-philippine-japanese-deals",
    title: "Indian Billionaire's Motherson Spending Up To $529 Million On Philippine, Japanese Deals",
    author: "Jonathan Burgos",
    authorRole: "Forbes Staff",
    category: "Business",
    image:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "feat-4",
    slug: "global-fintech-unicorns-ipo-pipeline",
    title: "Inside The 2027 IPO Pipeline: Five Fintech Giants Ready To Go Public",
    author: "Jeff Kauflin",
    authorRole: "Forbes Staff",
    category: "Money",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=85",
  },
];

export const QUOTE_OF_THE_DAY_MOCK = {
  quote:
    "It's not the will to win that matters... Everyone has that. It's the will to prepare to win that matters.",
  author: "Bear Bryant",
  role: "Athlete and Coach",
};

export const CATEGORY_BAND_MOCKS: Record<string, HomeArticle[]> = {
  Money: [
    {
      id: "m-1",
      slug: "treasury-yields-wall-street-outlook",
      title: "Why Bond Markets Are Rethinking The Federal Reserve's Next Move",
      author: "Hank Tucker",
      authorRole: "Forbes Staff",
      category: "Money",
      image:
        "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80",
    },
    {
      id: "m-2",
      slug: "humanities-majors-succeed-ai-era",
      title: "5 Things Humanities Majors Should Do To Succeed In The AI Era",
      author: "Lisa Chambers",
      authorRole: "Staff Writer",
      category: "Money",
      image:
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "m-3",
      slug: "paid-family-sick-leave-small-businesses",
      title: "As Paid Family And Sick Leave Spreads To 14 States, Small Businesses Adapt",
      author: "John Schroyer",
      authorRole: "Staff Writer",
      category: "Money",
      image:
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "m-4",
      slug: "forbes-top-25-public-colleges",
      title: "Forbes' Top 25 Public Colleges",
      author: "Janet Novack",
      authorRole: "Assistant Managing Editor",
      category: "Money",
      image:
        "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "m-5",
      slug: "older-adults-care-life-expectancy",
      title: "Do Older Adults Need More Care As Life Expectancy Increases? Maybe Not",
      author: "Howard Gleckman",
      authorRole: "Senior Contributor",
      category: "Money",
      image:
        "https://images.unsplash.com/photo-1516307365426-bea591f05011?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "m-6",
      slug: "student-loan-borrowers-4-things-repayment",
      title: "Student Loan Borrowers, Do These 4 Things As Changes Complicate Repayment",
      author: "Adam S. Minsky",
      authorRole: "Senior Contributor",
      category: "Money",
      image:
        "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "m-7",
      slug: "etf-inflows-hit-trillion-milestone",
      title: "Active ETF Inflows Cross Record Milestone As Retail Investors Rotate",
      author: "Sergei Klebnikov",
      authorRole: "Forbes Staff",
      category: "Money",
      image:
        "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=300&q=80",
    },
  ],
  Innovation: [
    {
      id: "i-1",
      slug: "mobile-security-malware-websites-report",
      title: "Hackers Are Serving Malware To Smartphones Via Hundreds Of Infected Websites",
      author: "Thomas Brewster",
      authorRole: "Forbes Staff",
      category: "Innovation",
      image:
        "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1000&q=80",
    },
    {
      id: "i-2",
      slug: "federal-agencies-cyber-forensics-tool",
      title: "Agencies Just Bought A Forensics Tool Used To Break A Major Mobile Security Feature",
      author: "Thomas Brewster",
      authorRole: "Forbes Staff",
      category: "Innovation",
      image:
        "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "i-3",
      slug: "the-agentic-20-list-2026",
      title: "The Agentic 20: Companies Redefining Autonomous Enterprise Software",
      author: "Rashi Shrivastava",
      authorRole: "Forbes Staff",
      category: "Innovation",
      image:
        "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "i-4",
      slug: "ai-startup-tax-agencies-audits",
      title: "This AI Startup Is Selling Tax Agencies A New Way To Find Cheats",
      author: "Anna Tong",
      authorRole: "Forbes Staff",
      category: "Innovation",
      image:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "i-5",
      slug: "social-platforms-advertising-rules-scams",
      title: "Social Media Platforms Relaxed Advertising Rules. Scams Have Exploded Ever Since.",
      author: "Katharine Schwab",
      authorRole: "Assistant Managing Editor",
      category: "Innovation",
      image:
        "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "i-6",
      slug: "cleveland-clinic-developing-ai-monitor-brain",
      title: "How Cleveland Clinic Is Developing AI To Monitor The Brain",
      author: "Amy Feldman",
      authorRole: "Senior Editor",
      category: "Innovation",
      image:
        "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "i-7",
      slug: "next-gen-smartphone-release-slim-camera",
      title: "Next-Gen Flagship Release Date And Design Update: Report Reveals Slim Camera Panel",
      author: "David Phelan",
      authorRole: "Senior Contributor",
      category: "Innovation",
      image:
        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=300&q=80",
    },
  ],
  Lifestyle: [
    {
      id: "l-1",
      slug: "architectural-hotels-redefining-alpine-luxury",
      title: "Inside The Architectural Mountain Retreats Redefining Alpine Luxury",
      author: "Laura Begley Bloom",
      authorRole: "Senior Contributor",
      category: "Lifestyle",
      image:
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1000&q=80",
    },
    {
      id: "l-2",
      slug: "michelin-chefs-sustainable-fine-dining",
      title: "How Top Michelin Chefs Are Reinventing Fine Dining With Zero-Waste Menus",
      author: "Larry Olmsted",
      authorRole: "Senior Contributor",
      category: "Lifestyle",
      image:
        "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "l-3",
      slug: "electric-grand-tourers-2027-preview",
      title: "The New Electric Grand Tourers Blending Heritage Craft With 1,000 Horsepower",
      author: "Peter Lyon",
      authorRole: "Contributor",
      category: "Lifestyle",
      image:
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "l-4",
      slug: "collectible-mechanical-watches-auctions",
      title: "Independent Watchmakers Steal The Spotlight At Geneva Autumn Auctions",
      author: "Roberta Naas",
      authorRole: "Contributor",
      category: "Lifestyle",
      image:
        "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "l-5",
      slug: "best-cultural-destinations-spring-2027",
      title: "12 Cultural Capitals Drawing Design Lovers This Spring",
      author: "Breanna Wilson",
      authorRole: "Contributor",
      category: "Lifestyle",
      image:
        "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "l-6",
      slug: "rare-vintage-bordeaux-investment-guide",
      title: "A Collector's Guide To Cellaring Rare Vintage Bordeaux",
      author: "Brian Freedman",
      authorRole: "Contributor",
      category: "Lifestyle",
      image:
        "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "l-7",
      slug: "private-island-conservation-resorts",
      title: "How Private Island Resorts Are Funding Marine Conservation",
      author: "Jim Dobson",
      authorRole: "Senior Contributor",
      category: "Lifestyle",
      image:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80",
    },
  ],
  Billionaires: [
    {
      id: "b-1",
      slug: "silicon-valley-secret-billionaire-kingmaker",
      title: "How A Silicon Valley Cofounder Became Tech's Quiet Billionaire Kingmaker",
      author: "Alicia Park",
      authorRole: "Reporter",
      category: "Billionaires",
      image:
        "https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=1000&q=80",
    },
    {
      id: "b-2",
      slug: "billionaire-philanthropy-1-billion-donation",
      title: "Mackenzie Scott Gives $1 Billion To Feeding America—Biggest Known Donation Yet",
      author: "Alison Durkee",
      authorRole: "Forbes Staff",
      category: "Billionaires",
      image:
        "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "b-3",
      slug: "exclusive-legendary-hedge-fund-billionaire",
      title: "Exclusive: Legendary Hedge Fund Billionaire Talks Philanthropy And Global Markets",
      author: "Luisa Kroll",
      authorRole: "Executive Editor",
      category: "Billionaires",
      image:
        "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "b-4",
      slug: "inside-port-royal-exclusive-billionaire-enclave",
      title: "Inside Port Royal, The Exclusive Billionaire Enclave Home To Global Moguls",
      author: "Giacomo Tognini",
      authorRole: "Senior Editor",
      category: "Billionaires",
      image:
        "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "b-5",
      slug: "cloud-software-rally-lifts-founder-wealth",
      title: "Tech Founder Rises In Global Wealth Rankings As Enterprise Cloud Stock Rallies",
      author: "Alison Durkee",
      authorRole: "Forbes Staff",
      category: "Billionaires",
      image:
        "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "b-6",
      slug: "entertainment-billionaires-catalog-deals",
      title: "Hundreds Of Millions Of Reasons Why Media Catalog Deals Keep Minting Billionaires",
      author: "Matt Craig",
      authorRole: "Senior Reporter",
      category: "Billionaires",
      image:
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "b-7",
      slug: "tycoons-open-new-philippine-integrated-resorts",
      title: "Tycoons Expand New Southeast Asian Integrated Resorts As Tourism Rebounds",
      author: "Ian Sayson",
      authorRole: "Forbes Staff",
      category: "Billionaires",
      image:
        "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=300&q=80",
    },
  ],
  Leadership: [
    {
      id: "ld-1",
      slug: "saas-pocalypse-greatly-exaggerated",
      title: "The SaaS-Pocalypse Has Been Greatly Exaggerated",
      author: "Megan Poinski",
      authorRole: "Staff Writer",
      category: "Leadership",
      image:
        "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1000&q=80",
    },
    {
      id: "ld-2",
      slug: "how-amazon-edged-out-apple-best-company",
      title: "How Amazon Edged Out Apple To Become America's Best Company",
      author: "Heather Newman",
      authorRole: "Deputy Editor",
      category: "Leadership",
      image:
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "ld-3",
      slug: "best-companies-in-every-state-2026",
      title: "From Walmart To Wegmans: These Are The Best Companies In Every State",
      author: "Heather Newman",
      authorRole: "Deputy Editor",
      category: "Leadership",
      image:
        "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=600&q=80",
    },
    {
      id: "ld-4",
      slug: "humanities-majors-leadership-ai-era",
      title: "5 Things Humanities Majors Should Do To Succeed In The AI Era",
      author: "Lisa Chambers",
      authorRole: "Staff Writer",
      category: "Leadership",
      image:
        "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "ld-5",
      slug: "paid-leave-workplace-culture-shift",
      title: "As Paid Family And Sick Leave Spreads To 14 States, Small Businesses Struggle",
      author: "John Schroyer",
      authorRole: "Staff Writer",
      category: "Leadership",
      image:
        "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "ld-6",
      slug: "udemy-cofounder-in-person-ai-academy",
      title: "Udemy Cofounder Pivots To In-Person Learning With New Academy For AI Phenoms",
      author: "Lisa Chambers",
      authorRole: "Staff Writer",
      category: "Leadership",
      image:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    },
    {
      id: "ld-7",
      slug: "chief-ai-officers-boardroom-priorities",
      title: "Inside The First 100 Days Of Fortune 500 Chief AI Officers",
      author: "Jena McGregor",
      authorRole: "Senior Editor",
      category: "Leadership",
      image:
        "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=300&q=80",
    },
  ],
};
