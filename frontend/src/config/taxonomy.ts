export interface CategoryItem {
  id: string;
  slug: string;
  name: string;
  showInFooterBar?: boolean;
  subcategories: { name: string; slug: string }[];
}

/**
 * Single Source of Truth for all Categories & Subcategories.
 * Updating this array automatically updates Header, Search Directory, Footer,
 * Category Routes, Writer Editor, Admin Filters, and Newsletter matching.
 */
export const TAXONOMY: CategoryItem[] = [
  {
    id: "billionaires",
    slug: "billionaires",
    name: "Billionaires",
    showInFooterBar: true,
    subcategories: [
      { name: "World's Billionaires", slug: "worlds-billionaires" },
      { name: "Forbes 400", slug: "forbes-400" },
      { name: "America's Richest Self-Made Women", slug: "self-made-women" },
      { name: "China's Richest", slug: "chinas-richest" },
      { name: "India's Richest", slug: "indias-richest" },
    ],
  },
  {
    id: "innovation",
    slug: "innovation",
    name: "Innovation",
    showInFooterBar: true,
    subcategories: [
      { name: "AI Future Of Work", slug: "ai-future-of-work" },
      { name: "AI", slug: "ai" },
      { name: "Cybersecurity", slug: "cybersecurity" },
      { name: "Cloud & Enterprise Tech", slug: "enterprise-tech" },
      { name: "Consumer Tech", slug: "consumer-tech" },
      { name: "Science", slug: "science" },
    ],
  },
  {
    id: "leadership",
    slug: "leadership",
    name: "Leadership",
    showInFooterBar: true,
    subcategories: [
      { name: "Under 30", slug: "under-30" },
      { name: "C-Suite", slug: "c-suite" },
      { name: "Careers", slug: "careers" },
      { name: "Education", slug: "education" },
      { name: "Enterprise Growth", slug: "enterprise-growth" },
    ],
  },
  {
    id: "money",
    slug: "money",
    name: "Money",
    showInFooterBar: true,
    subcategories: [
      { name: "ETF Investing Trends", slug: "etf-investing" },
      { name: "Banking & Insurance", slug: "banking-insurance" },
      { name: "ETFs & Mutual Funds", slug: "etfs-mutual-funds" },
      { name: "Fintech", slug: "fintech" },
      { name: "Hedge Funds & Private Equity", slug: "hedge-funds-private-equity" },
    ],
  },
  {
    id: "business",
    slug: "business",
    name: "Business",
    showInFooterBar: true,
    subcategories: [
      { name: "Aerospace & Defense", slug: "aerospace-defense" },
      { name: "Energy", slug: "energy" },
      { name: "Food & Drink", slug: "food-drink" },
      { name: "Hollywood & Entertainment", slug: "hollywood-entertainment" },
      { name: "Law", slug: "law" },
    ],
  },
  {
    id: "small-business",
    slug: "small-business",
    name: "Small Business",
    showInFooterBar: true,
    subcategories: [
      { name: "Entrepreneurs", slug: "entrepreneurs" },
      { name: "Small Business Growth Strategy", slug: "small-business-growth" },
      { name: "Small Business Strategy", slug: "small-business-strategy" },
      { name: "Small Business Taxes", slug: "small-business-taxes" },
      { name: "Small Business Tech and Innovation", slug: "small-business-tech" },
    ],
  },
  {
    id: "lifestyle",
    slug: "lifestyle",
    name: "Lifestyle",
    showInFooterBar: true,
    subcategories: [
      { name: "Luxury Travel", slug: "luxury-travel" },
      { name: "Arts", slug: "arts" },
      { name: "Boats & Planes", slug: "boats-planes" },
      { name: "Cars & Bikes", slug: "cars-bikes" },
      { name: "Dining", slug: "dining" },
    ],
  },
  {
    id: "vetted",
    slug: "vetted",
    name: "Vetted",
    showInFooterBar: true,
    subcategories: [
      { name: "Mattress & Sleep", slug: "mattress-sleep" },
      { name: "Home", slug: "home-goods" },
      { name: "Fashion", slug: "fashion" },
      { name: "Gear", slug: "gear" },
    ],
  },
  {
    id: "real-estate",
    slug: "real-estate",
    name: "Real Estate",
    showInFooterBar: true,
    subcategories: [
      { name: "Commercial Real Estate", slug: "commercial-real-estate" },
      { name: "Global Properties", slug: "global-properties" },
      { name: "Residential Real Estate", slug: "residential-real-estate" },
    ],
  },
  {
    id: "lists",
    slug: "lists",
    name: "Lists",
    showInFooterBar: true,
    subcategories: [
      { name: "30 Under 30", slug: "30-under-30" },
      { name: "50 Over 50", slug: "50-over-50" },
      { name: "Top Colleges", slug: "top-colleges" },
    ],
  },
  {
    id: "advisor",
    slug: "advisor",
    name: "Advisor",
    showInFooterBar: true,
    subcategories: [
      { name: "Credit Cards", slug: "credit-cards" },
      { name: "Mortgages & Loans", slug: "mortgages-loans" },
      { name: "Banking", slug: "banking" },
      { name: "Insurance", slug: "insurance" },
    ],
  },
  {
    id: "digital-assets",
    slug: "digital-assets",
    name: "Digital Assets",
    showInFooterBar: false,
    subcategories: [
      { name: "Crypto News", slug: "crypto-news" },
      { name: "Crypto Prices", slug: "crypto-prices" },
      { name: "Research", slug: "crypto-research" },
    ],
  },
  {
    id: "health",
    slug: "health",
    name: "Health",
    showInFooterBar: false,
    subcategories: [
      { name: "Mental Health", slug: "mental-health" },
      { name: "Healthcare", slug: "healthcare" },
      { name: "Medical Devices", slug: "medical-devices" },
    ],
  },
];

export const FOOTER_BAR_CATEGORIES = TAXONOMY.filter((c) => c.showInFooterBar);
