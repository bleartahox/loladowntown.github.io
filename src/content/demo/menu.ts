import type { MenuCategory, MenuItem } from "@/types/content";

/**
 * ─────────────────────────────────────────────────────────────
 * DEMO MENU: NOT VERIFIED PRODUCTION CONTENT
 * Dish names come from the project brief ("preliminary demonstration
 * dishes"). Descriptions only restate what the name implies.
 * Prices, ingredients, allergens and dietary tags are intentionally
 * left EMPTY until the owner verifies them in the dashboard.
 * Drinks use generic, widely known names as stand-ins only.
 * ─────────────────────────────────────────────────────────────
 */

const cat = (
  id: string,
  kind: MenuCategory["kind"],
  sq: string,
  en: string,
  sortOrder: number,
  highlight: MenuCategory["highlight"] = null,
): MenuCategory => ({ id, slug: id, kind, name: { sq, en }, description: null, sortOrder, published: true, highlight });

export const demoCategories: MenuCategory[] = [
  cat("breakfast", "food", "Mëngjes", "Breakfast", 10, "day"),
  cat("brunch", "food", "Brunch", "Brunch", 20, "day"),
  cat("tapas", "food", "Tapas", "Tapas", 30, "night"),
  cat("night-bites", "food", "Kafshata nate", "Night Bites", 40, "night"),
  cat("sandwiches", "food", "Sanduiçë", "Sandwiches", 50),
  cat("street-food", "food", "Street food", "Street Food", 60),
  cat("wraps", "food", "Wraps", "Wraps", 70),
  cat("pasta", "food", "Pasta", "Pasta", 80),
  cat("salads", "food", "Sallata", "Salads", 90),
  cat("desserts", "food", "Ëmbëlsira", "Desserts", 100),
  cat("coffee", "drinks", "Kafe", "Coffee", 110, "day"),
  cat("fresh-drinks", "drinks", "Pije të freskëta", "Fresh Drinks", 120, "day"),
  cat("cocktails", "drinks", "Kokteje", "Cocktails", 130, "night"),
  cat("wine", "drinks", "Verë", "Wine", 140, "night"),
  cat("beer", "drinks", "Birra", "Beer", 150),
];

let order = 0;
const item = (
  slug: string,
  categoryId: string,
  name: { sq: string; en: string },
  description: { sq: string; en: string } | null,
  extra: Partial<MenuItem> = {},
): MenuItem => ({
  id: `demo-${slug}`,
  slug,
  categoryId,
  name,
  description,
  ingredients: null,
  priceCents: null,
  imageUrl: null,
  imageArt: null,
  available: true,
  dietaryTags: [],
  allergens: [],
  allergensVerified: false,
  featured: false,
  sortOrder: (order += 10),
  published: true,
  isDemo: true,
  ...extra,
});

export const demoItems: MenuItem[] = [
  item(
    "avo-cream-toast",
    "breakfast",
    { sq: "Avo Cream Toast", en: "Avo Cream Toast" },
    { sq: "Tost me krem avokadoje.", en: "Toast with avocado cream." },
    { featured: true, imageArt: "food-brunch" },
  ),
  item(
    "french-omelette",
    "breakfast",
    { sq: "Omëletë franceze", en: "French Omelette" },
    { sq: "Omëleta klasike, e butë dhe e palosur.", en: "The classic, soft and folded." },
    { featured: true, imageArt: "food-plate" },
  ),
  item(
    "chicken-caprese",
    "sandwiches",
    { sq: "Chicken Caprese", en: "Chicken Caprese" },
    { sq: "Pulë në stilin caprese.", en: "Chicken, caprese style." },
    { featured: true, imageArt: "food-brunch" },
  ),
  item(
    "nikki-steak-sandwich",
    "sandwiches",
    { sq: "Nikki Steak Sandwich", en: "Nikki Steak Sandwich" },
    { sq: "Sanduiç me biftek.", en: "A steak sandwich." },
    { imageArt: "food-plate" },
  ),
  item(
    "og-takonikka",
    "street-food",
    { sq: "OG TakoNikka", en: "OG TakoNikka" },
    { sq: "Tako, në mënyrën e Lolës.", en: "Tacos, the Lola way." },
    { featured: true, imageArt: "food-flash" },
  ),
  item(
    "hungry-burrito",
    "wraps",
    { sq: "Hungry Burrito", en: "Hungry Burrito" },
    { sq: "Për kur je vërtet i uritur.", en: "For when you're properly hungry." },
    { imageArt: "food-flash" },
  ),
  item(
    "shrimp-linguine",
    "pasta",
    { sq: "Linguine me karkaleca", en: "Shrimp Linguine" },
    { sq: "Linguine me karkaleca deti.", en: "Linguine with shrimp." },
    { featured: true, imageArt: "food-plate" },
  ),
  item(
    "lolas-salad",
    "salads",
    { sq: "Sallata e Lolës", en: "Lola's Salad" },
    { sq: "Sallata e shtëpisë.", en: "The house salad." },
    { imageArt: "food-brunch" },
  ),
  item(
    "pistachio-cheesecake",
    "desserts",
    { sq: "Cheesecake me fëstëk", en: "Pistachio Cheesecake" },
    { sq: "Cheesecake me fëstëk.", en: "Cheesecake with pistachio." },
    { featured: true, imageArt: "food-plate" },
  ),
  // Tapas / Night bites: placeholders so the night experience can be previewed
  item(
    "tapas-board",
    "tapas",
    { sq: "Tapas për t'i ndarë (shembull)", en: "Tapas to share (example)" },
    { sq: "Shembull demo: zëvendësohet nga menuja e verifikuar.", en: "Demo example: replaced by the verified menu." },
    { featured: true, imageArt: "food-flash" },
  ),
  item(
    "night-skewers",
    "night-bites",
    { sq: "Hell nate (shembull)", en: "Night skewers (example)" },
    { sq: "Shembull demo: zëvendësohet nga menuja e verifikuar.", en: "Demo example: replaced by the verified menu." },
    { featured: true, imageArt: "food-flash" },
  ),
  // Drinks: generic stand-ins
  item("espresso", "coffee", { sq: "Espresso", en: "Espresso" }, null),
  item("macchiato", "coffee", { sq: "Makiato", en: "Macchiato" }, null, { featured: true }),
  item("cappuccino", "coffee", { sq: "Kapuçino", en: "Cappuccino" }, null),
  item(
    "fresh-orange",
    "fresh-drinks",
    { sq: "Lëng portokalli i shtrydhur", en: "Fresh orange juice" },
    null,
    { featured: true, imageArt: "cocktail-red" },
  ),
  item(
    "lolas-special",
    "cocktails",
    { sq: "Lola's Special", en: "Lola's Special" },
    null,
    { featured: true, imageUrl: "/images/cocktails/lolas-special.jpg", imageArt: "cocktail-red" },
  ),
  item(
    "spritz",
    "cocktails",
    { sq: "Spritz", en: "Spritz" },
    { sq: "Klasiku italian i pasdites.", en: "The Italian afternoon classic." },
    {
      featured: true,
      imageUrl: "/images/cocktails/spritz-straw.jpg",
      imageArt: "cocktail-red",
      ingredients: { sq: "Aperitiv i hidhur, prosecco, sodë, portokall", en: "Bitter aperitif, prosecco, soda, orange" },
    },
  ),
  item(
    "negroni",
    "cocktails",
    { sq: "Negroni", en: "Negroni" },
    { sq: "Pjesë të barabarta, pa kompromis.", en: "Equal parts, no compromise." },
    {
      featured: true,
      imageUrl: "/images/cocktails/negroni.jpg",
      imageArt: "cocktail-red",
      ingredients: { sq: "Xhin, bitter, vermut i kuq", en: "Gin, bitter, sweet vermouth" },
    },
  ),
  item(
    "pink-highball",
    "cocktails",
    { sq: "Highball rozë (shembull)", en: "Pink highball (example)" },
    { sq: "Shembull demo i koktejit rozë nga fotot.", en: "Demo stand-in for the pink cocktail in the photos." },
    { featured: true, imageArt: "cocktail-pink" },
  ),
  item(
    "espresso-martini",
    "cocktails",
    { sq: "Espresso Martini", en: "Espresso Martini" },
    { sq: "Kur kafja dhe nata takohen.", en: "Where coffee meets the night." },
    {
      featured: true,
      imageUrl: "/images/cocktails/espresso-martini.jpg",
      imageArt: "cocktail-pink",
      ingredients: { sq: "Vodka, liker kafeje, espresso", en: "Vodka, coffee liqueur, espresso" },
    },
  ),
  item(
    "cosmopolitan",
    "cocktails",
    { sq: "Cosmopolitan", en: "Cosmopolitan" },
    null,
    { featured: true, imageUrl: "/images/cocktails/cosmopolitan.jpg", imageArt: "cocktail-pink" },
  ),
  item(
    "long-island",
    "cocktails",
    { sq: "Long Island", en: "Long Island" },
    null,
    { featured: true, imageUrl: "/images/cocktails/long-island.jpg", imageArt: "cocktail-red" },
  ),
  item(
    "moscow-mule",
    "cocktails",
    { sq: "Moscow Mule", en: "Moscow Mule" },
    null,
    { featured: true, imageUrl: "/images/cocktails/moscow-mule.jpg", imageArt: "cocktail-red" },
  ),
  item("house-red", "wine", { sq: "Verë e kuqe e shtëpisë", en: "House red" }, null),
  item("house-white", "wine", { sq: "Verë e bardhë e shtëpisë", en: "House white" }, null),
  item("draft-beer", "beer", { sq: "Birrë e çezmës", en: "Draft beer" }, null),
];
