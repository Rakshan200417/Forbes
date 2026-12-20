export type CategoryBandLayout = "lead-left" | "lead-right";

export interface HomepageCategoryBandConfig {
  id: string;
  category: string;
  slug: string;
  layout: CategoryBandLayout;
  /** Total articles displayed in this band: 1 lead + 2 side medium + N bottom compact (default 7 = 1 + 2 + 4) */
  count: number;
  /** Optional ad banner directly after this band */
  showAdAfter?: boolean;
}

/**
 * Homepage Placement Keys used in Admin / Writer Editor dropdown.
 * Priority Rule: If an article has a homepage_placement != "None",
 * it routes directly to that placement slot on the Homepage (and still appears on its category/subcategory pages).
 */
export const HOMEPAGE_PLACEMENTS = [
  "None",
  "Home - Breaking News",
  "Home - Cover Story",
  "Home - Hero Sub-Stories",
  "Home - New For You",
  "Home - Trending",
  "Home - Editors' Picks",
  "Home - Featured Carousel",
] as const;

export type HomepagePlacement = (typeof HOMEPAGE_PLACEMENTS)[number];

/**
 * Configurable counts for fixed placement modules on the Homepage.
 */
export const HOMEPAGE_SLOT_COUNTS = {
  breakingNews: 6,
  heroSubStories: 2,
  newForYou: 6, // paginated 2 at a time (1 of 3) via Smart Shuffle
  trending: 7,
  editorsPicks: 7,
  featuredCarousel: 5,
};

/**
 * Configurable Homepage Category Sections.
 * Change category names, order, layout, or article `count` right here — zero component rewrites needed!
 */
export const HOMEPAGE_CATEGORY_BANDS: HomepageCategoryBandConfig[] = [
  {
    id: "money",
    category: "Money",
    slug: "money",
    layout: "lead-left",
    count: 7,
    showAdAfter: false,
  },
  {
    id: "innovation",
    category: "Innovation",
    slug: "innovation",
    layout: "lead-right",
    count: 7,
    showAdAfter: true,
  },
  {
    id: "lifestyle",
    category: "Lifestyle",
    slug: "lifestyle",
    layout: "lead-left",
    count: 7,
    showAdAfter: false,
  },
  {
    id: "billionaires",
    category: "Billionaires",
    slug: "billionaires",
    layout: "lead-right",
    count: 7,
    showAdAfter: true,
  },
  {
    id: "leadership",
    category: "Leadership",
    slug: "leadership",
    layout: "lead-left",
    count: 7,
    showAdAfter: false,
  },
];
