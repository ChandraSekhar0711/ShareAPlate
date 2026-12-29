/**
 * Educational guides for the ShareAPlate Journal.
 * Note: Content is strictly practical educational guidance — no fabricated studies or statistics.
 * Designed so published articles can later be migrated to a Firestore `journal_articles` collection.
 */
export const JOURNAL_CATEGORIES = [
  'All',
  'Food Waste Awareness',
  'Food Safety & Responsible Sharing',
  'Sustainability',
];

export const JOURNAL_ARTICLES = [
  {
    slug: 'ways-to-reduce-food-waste-at-home',
    category: 'Food Waste Awareness',
    contentType: 'Educational Guide',
    title: '7 Practical Ways to Reduce Food Waste in Your Kitchen',
    excerpt:
      'Simple habits for planning meals, storing produce properly, and recognizing when wholesome surplus food should be shared while it is still fresh.',
    publishedDate: 'March 2026',
    readingTime: '4 min read',
    author: 'ShareAPlate Editorial Team',
    coverImage: '/images/food-fresh-produce.jpg',
    coverAlt:
      'Wicker basket of fresh seasonal vegetables, apples, citrus, and sourdough bread on a wooden neighborhood sharing table',
    sections: [
      {
        heading: '1. Audit what you already have before shopping',
        body: 'Take two minutes to scan your refrigerator, freezer, and pantry shelves before writing a grocery list. Grouping ingredients that need to be used soon helps you cook what you own rather than buying duplicates.',
      },
      {
        heading: '2. Store produce for longer freshness',
        body: 'Keep leafy greens wrapped loosely in a clean damp cloth, store root vegetables in a cool dry basket, and keep ethylene-producing fruits like apples and bananas separate from delicate herbs and greens.',
      },
      {
        heading: '3. Embrace flexible cooking',
        body: 'Soups, stir-fries, grain bowls, and frittatas are ideal ways to combine small amounts of leftover vegetables, herbs, and cooked grains into a satisfying meal.',
      },
      {
        heading: '4. Label leftovers clearly',
        body: 'Use masking tape or a washable marker to note the dish name and preparation date on containers. Visible dates help households prioritize older items first.',
      },
      {
        heading: '5. Freeze before freshness fades',
        body: 'Bread, ripe fruit, fresh herbs in olive oil, and extra portions of cooked stews freeze well when packed in airtight containers with the date written clearly on the lid.',
      },
      {
        heading: '6. Understand date labels carefully',
        body: 'Learn the difference between quality dates (like best-before) and strict safety dates. When in doubt, rely on proper storage conditions, smell, and appearance—and never share food past its safe eating window.',
      },
      {
        heading: '7. Share surplus early, not last-minute',
        body: 'If you realize after hosting a gathering or batch-cooking that you have wholesome extra servings, post them early so a neighbor has plenty of time to reserve and pick them up while quality is at its peak.',
      },
    ],
  },
  {
    slug: 'food-donation-safety-and-storage',
    category: 'Food Safety & Responsible Sharing',
    contentType: 'Educational Guide',
    title: 'How to Store, Label, and Share Surplus Food Safely',
    excerpt:
      'A practical checklist covering clean containers, refrigeration habits, allergen transparency, and best-before timing for responsible neighborhood sharing.',
    publishedDate: 'March 2026',
    readingTime: '5 min read',
    author: 'ShareAPlate Editorial Team',
    coverImage: '/images/food-homemade-pasta.jpg',
    coverAlt:
      'Freshly prepared pasta with roasted cherry tomatoes and basil stored neatly in sealed glass containers',
    sections: [
      {
        heading: 'Keep hot foods hot and cold foods cold',
        body: 'Cool freshly cooked meals quickly in shallow, clean containers before refrigerating. Never leave perishable dishes sitting out at room temperature for extended periods before listing or handing them off.',
      },
      {
        heading: 'Use clean, sealed, food-grade containers',
        body: 'Pack shared meals in washed, tightly lidded glass or food-safe containers—or sealed kraft boxes for dry bakery items. Clean packaging protects food quality during short neighborhood pickups.',
      },
      {
        heading: 'Always include clear dietary and allergen notes',
        body: 'Select every applicable dietary tag on your ShareAPlate listing (such as Vegetarian, Vegan, Dairy-Free, Gluten-Free, Nut-Free, or Halal) and clearly list notable ingredients like peanuts, tree nuts, shellfish, soy, eggs, or wheat.',
      },
      {
        heading: 'Set an honest best-before window',
        body: 'Every ShareAPlate listing requires a future best-before time. Setting a conservative window ensures meals are picked up and enjoyed while fresh, and allows the platform to automatically hide expired items.',
      },
      {
        heading: 'Coordinate a brief, clear handoff',
        body: 'Use the in-app reservation confirmation and pickup verification code so both sides know when to meet. Exact pickup addresses remain private until a donor approves the pickup request.',
      },
    ],
  },
  {
    slug: 'building-sustainable-food-sharing-habits',
    category: 'Sustainability',
    contentType: 'Educational Guide',
    title: 'Why Local Food Sharing Strengthens Sustainable Communities',
    excerpt:
      'Keeping edible food inside your neighborhood honors the water, labor, and energy behind every harvest—while building everyday trust between neighbors.',
    publishedDate: 'March 2026',
    readingTime: '4 min read',
    author: 'ShareAPlate Editorial Team',
    coverImage: '/images/journal-sustainability-table.jpg',
    coverAlt:
      'Overhead view of glass pantry jars of grains, lentils, fresh herbs, and seasonal vegetables on a pale oak table',
    sections: [
      {
        heading: 'Every meal carries hidden resources',
        body: 'Behind every loaf of bread or tray of roasted vegetables lies soil, freshwater, seeds, kitchen energy, and human effort. Keeping wholesome food in circulation respects those shared resources.',
      },
      {
        heading: 'Short local loops work best',
        body: 'Neighborhood-to-neighborhood sharing reduces the need for long-distance transport or complex cold chains. Surplus food moves straight from one kitchen or local cafe to a household nearby.',
      },
      {
        heading: 'From one-time action to shared culture',
        body: 'When responsible sharing becomes a normal habit—after community workshops, weekend baking, or seasonal gatherings—it replaces quiet waste with mutual care and practical sustainability.',
      },
      {
        heading: 'Start with a small, dependable step',
        body: 'You do not need to run a large pantry to make a meaningful difference. Listing one extra tray of clean, properly stored meals or volunteering for an occasional neighborhood pickup helps keep good food where it belongs.',
      },
    ],
  },
];

export function getArticleBySlug(slug) {
  return JOURNAL_ARTICLES.find((article) => article.slug === slug) || null;
}
