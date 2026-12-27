import type { Category, MenuItem, Restaurant } from "@/types/database";

export const SEED_CATEGORIES: Category[] = [
  { id: "cat-burgers", name: "Burgers", slug: "burgers", sort_order: 1 },
  { id: "cat-pizza", name: "Pizza", slug: "pizza", sort_order: 2 },
  { id: "cat-asian", name: "Asian & Wok", slug: "asian-wok", sort_order: 3 },
  { id: "cat-desi", name: "Desi Grill", slug: "desi-grill", sort_order: 4 },
  { id: "cat-chicken", name: "Fried Chicken", slug: "fried-chicken", sort_order: 5 },
  { id: "cat-desserts", name: "Desserts & Coffee", slug: "desserts-coffee", sort_order: 6 },
  { id: "cat-bowls", name: "Bowls & Salads", slug: "bowls-salads", sort_order: 7 },
];

export const SEED_RESTAURANTS: Restaurant[] = [
  {
    id: "rest-bamboo-burger",
    name: "Bamboo Burger Co.",
    slug: "bamboo-burger-co",
    description:
      "Double-seared smash burgers on toasted brioche buns, crisp skin-on fries, and signature black-pepper FOoD sauce.",
    cuisine_type: "Burgers",
    address: "14 Gulberg Main Blvd, Lahore",
    phone: "+92 300 1112233",
    image_url:
      "https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=1200",
    rating: 4.8,
    delivery_fee: 120,
    delivery_time_est: "20–30 min",
    is_open: true,
    is_featured: true,
    created_at: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "rest-obsidian-pizza",
    name: "Obsidian Pizza Lab",
    slug: "obsidian-pizza-lab",
    description:
      "48-hour cold-fermented sourdough pizzas blistered in a stone oven with fresh fior di latte and basil.",
    cuisine_type: "Pizza",
    address: "22 Clifton Block 4, Karachi",
    phone: "+92 300 2223344",
    image_url:
      "https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg?auto=compress&cs=tinysrgb&w=1200",
    rating: 4.9,
    delivery_fee: 150,
    delivery_time_est: "25–35 min",
    is_open: true,
    is_featured: true,
    created_at: "2026-12-02T10:00:00.000Z",
  },
  {
    id: "rest-panda-wok",
    name: "Panda Wok & Noodles",
    slug: "panda-wok-noodles",
    description:
      "Smoky wok-tossed noodles, deeply savory ramen bowls, and handmade bamboo-steamed dumplings.",
    cuisine_type: "Asian & Wok",
    address: "F-7 Markaz, Islamabad",
    phone: "+92 300 3334455",
    image_url:
      "https://images.pexels.com/photos/884600/pexels-photo-884600.jpeg?auto=compress&cs=tinysrgb&w=1200",
    rating: 4.7,
    delivery_fee: 130,
    delivery_time_est: "25–40 min",
    is_open: true,
    is_featured: true,
    created_at: "2026-12-03T10:00:00.000Z",
  },
  {
    id: "rest-charcoal-grill",
    name: "Charcoal & Co. Grill",
    slug: "charcoal-co-grill",
    description:
      "Live-charcoal tikkas, saffron dum biryani, and flaky garlic naan baked hot to order.",
    cuisine_type: "Desi Grill",
    address: "89 MM Alam Road, Lahore",
    phone: "+92 300 4445566",
    image_url:
      "https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=1200",
    rating: 4.8,
    delivery_fee: 100,
    delivery_time_est: "30–45 min",
    is_open: true,
    is_featured: true,
    created_at: "2026-12-04T10:00:00.000Z",
  },
  {
    id: "rest-crisp-club",
    name: "Crisp Club Kitchen",
    slug: "crisp-club-kitchen",
    description:
      "Extra-crunchy buttermilk fried chicken tenders, sticky glazed wings, and loaded fries.",
    cuisine_type: "Fried Chicken",
    address: "45 Bahadurabad, Karachi",
    phone: "+92 300 5556677",
    image_url:
      "https://images.pexels.com/photos/60616/fried-chicken-chicken-fried-crunchy-60616.jpeg?auto=compress&cs=tinysrgb&w=1200",
    rating: 4.6,
    delivery_fee: 110,
    delivery_time_est: "20–30 min",
    is_open: true,
    is_featured: false,
    created_at: "2026-12-05T10:00:00.000Z",
  },
  {
    id: "rest-kumo-bake",
    name: "Kumo Bake & Brew",
    slug: "kumo-bake-brew",
    description:
      "Velvety burnt Basque cheesecakes, iced Spanish lattes, and monochrome cookies & cream shakes.",
    cuisine_type: "Desserts & Coffee",
    address: "Kohsar Market, Islamabad",
    phone: "+92 300 6667788",
    image_url:
      "https://images.pexels.com/photos/291528/pexels-photo-291528.jpeg?auto=compress&cs=tinysrgb&w=1200",
    rating: 4.9,
    delivery_fee: 90,
    delivery_time_est: "15–25 min",
    is_open: true,
    is_featured: true,
    created_at: "2026-12-06T10:00:00.000Z",
  },
];

export const SEED_MENU_ITEMS: MenuItem[] = [
  {
    id: "item-classic-smash",
    restaurant_id: "rest-bamboo-burger",
    category_id: "cat-burgers",
    name: "Classic Panda Smash",
    description:
      "Double smashed beef patties, aged cheddar, caramelized onions, crisp pickles, and house FOoD sauce on toasted brioche.",
    price: 950,
    image_url:
      "https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: true,
    created_at: "2026-12-01T11:00:00.000Z",
  },
  {
    id: "item-truffle-melt",
    restaurant_id: "rest-bamboo-burger",
    category_id: "cat-burgers",
    name: "Truffle Mushroom Melt",
    description:
      "Roasted cremini mushrooms, melted Swiss cheese, and cracked black-pepper aioli on a warm brioche bun.",
    price: 1150,
    image_url:
      "https://images.pexels.com/photos/1199957/pexels-photo-1199957.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: false,
    created_at: "2026-12-01T11:05:00.000Z",
  },
  {
    id: "item-spicy-chicken-burger",
    restaurant_id: "rest-bamboo-burger",
    category_id: "cat-burgers",
    name: "Spicy Crunch Chicken Burger",
    description:
      "Crispy buttermilk chicken thigh glazed in chili honey, crunchy slaw, and jalapeño mayo.",
    price: 850,
    image_url:
      "https://images.pexels.com/photos/2983101/pexels-photo-2983101.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: true,
    created_at: "2026-12-01T11:10:00.000Z",
  },
  {
    id: "item-pepper-fries",
    restaurant_id: "rest-bamboo-burger",
    category_id: "cat-chicken",
    name: "Black Pepper Loaded Fries",
    description:
      "Golden skin-on fries topped with cheddar sauce, grilled onions, and freshly cracked black pepper.",
    price: 520,
    image_url:
      "https://images.pexels.com/photos/1583884/pexels-photo-1583884.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: false,
    created_at: "2026-12-01T11:15:00.000Z",
  },
  {
    id: "item-margherita",
    restaurant_id: "rest-obsidian-pizza",
    category_id: "cat-pizza",
    name: "Margherita Classica",
    description:
      "Crushed San Marzano tomatoes, fior di latte mozzarella, fresh basil leaves, and extra-virgin olive oil.",
    price: 1450,
    image_url:
      "https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: true,
    created_at: "2026-12-02T11:00:00.000Z",
  },
  {
    id: "item-pepperoni-pie",
    restaurant_id: "rest-obsidian-pizza",
    category_id: "cat-pizza",
    name: "Smoked Pepperoni Pie",
    description:
      "Double charred beef pepperoni cups, stretchy mozzarella, chili flakes, and a light hot honey finish.",
    price: 1750,
    image_url:
      "https://images.pexels.com/photos/2147491/pexels-photo-2147491.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: true,
    created_at: "2026-12-02T11:05:00.000Z",
  },
  {
    id: "item-truffle-bianca",
    restaurant_id: "rest-obsidian-pizza",
    category_id: "cat-pizza",
    name: "Truffle Bianca Pizza",
    description:
      "White garlic cream base, wild roasted mushrooms, caramelized shallots, parmesan, and peppery arugula.",
    price: 1850,
    image_url:
      "https://images.pexels.com/photos/708587/pexels-photo-708587.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: false,
    created_at: "2026-12-02T11:10:00.000Z",
  },
  {
    id: "item-caesar-salad",
    restaurant_id: "rest-obsidian-pizza",
    category_id: "cat-bowls",
    name: "Charred Caesar Salad",
    description:
      "Crisp romaine hearts, shaved aged parmesan, garlic sourdough croutons, and lemon-pepper dressing.",
    price: 790,
    image_url:
      "https://images.pexels.com/photos/1211887/pexels-photo-1211887.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: false,
    created_at: "2026-12-02T11:15:00.000Z",
  },
  {
    id: "item-black-garlic-ramen",
    restaurant_id: "rest-panda-wok",
    category_id: "cat-asian",
    name: "Black Garlic Ramen",
    description:
      "Velvety roasted black-garlic broth, springy wheat noodles, jammy soft-boiled egg, scallions, and chili crisp.",
    price: 1280,
    image_url:
      "https://images.pexels.com/photos/884600/pexels-photo-884600.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: true,
    created_at: "2026-12-03T11:00:00.000Z",
  },
  {
    id: "item-chow-mein",
    restaurant_id: "rest-panda-wok",
    category_id: "cat-asian",
    name: "Wok-Tossed Chicken Chow Mein",
    description:
      "High-heat egg noodles tossed with tender chicken strips, crisp snap peas, cabbage, and roasted sesame soy.",
    price: 980,
    image_url:
      "https://images.pexels.com/photos/2347311/pexels-photo-2347311.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: false,
    created_at: "2026-12-03T11:05:00.000Z",
  },
  {
    id: "item-dumplings",
    restaurant_id: "rest-panda-wok",
    category_id: "cat-asian",
    name: "Steamed Bamboo Dumplings",
    description:
      "Six handmade chicken and chive dumplings served with house black vinegar and toasted chili dip.",
    price: 760,
    image_url:
      "https://images.pexels.com/photos/2098134/pexels-photo-2098134.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: true,
    created_at: "2026-12-03T11:10:00.000Z",
  },
  {
    id: "item-malai-boti",
    restaurant_id: "rest-charcoal-grill",
    category_id: "cat-desi",
    name: "Charcoal Malai Boti Platter",
    description:
      "Creamy charcoal-grilled boneless chicken skewers paired with mint chutney and warm garlic naan.",
    price: 1350,
    image_url:
      "https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: true,
    created_at: "2026-12-04T11:00:00.000Z",
  },
  {
    id: "item-dum-biryani",
    restaurant_id: "rest-charcoal-grill",
    category_id: "cat-desi",
    name: "Royal Dum Chicken Biryani",
    description:
      "Slow-steamed saffron basmati rice layered with spiced chicken, crispy fried onions, and cool raita.",
    price: 890,
    image_url:
      "https://images.pexels.com/photos/12737656/pexels-photo-12737656.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: true,
    created_at: "2026-12-04T11:05:00.000Z",
  },
  {
    id: "item-kebab-wrap",
    restaurant_id: "rest-charcoal-grill",
    category_id: "cat-desi",
    name: "Seekh Kebab Paratha Wrap",
    description:
      "Smoky minced beef kebabs rolled inside flaky paratha with red onion rings and green chutney.",
    price: 640,
    image_url:
      "https://images.pexels.com/photos/461198/pexels-photo-461198.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: false,
    created_at: "2026-12-04T11:10:00.000Z",
  },
  {
    id: "item-crunch-box",
    restaurant_id: "rest-crisp-club",
    category_id: "cat-chicken",
    name: "Crunch Box (4 pc Tenders)",
    description:
      "Four golden buttermilk chicken tenders, seasoned crinkle fries, slaw, and two signature dipping sauces.",
    price: 1120,
    image_url:
      "https://images.pexels.com/photos/60616/fried-chicken-chicken-fried-crunchy-60616.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: true,
    created_at: "2026-12-05T11:00:00.000Z",
  },
  {
    id: "item-sriracha-wings",
    restaurant_id: "rest-crisp-club",
    category_id: "cat-chicken",
    name: "Honey Sriracha Wings (8 pc)",
    description:
      "Double-fried crispy wings glazed in sticky honey sriracha butter and finished with white sesame seeds.",
    price: 980,
    image_url:
      "https://images.pexels.com/photos/2338407/pexels-photo-2338407.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: false,
    created_at: "2026-12-05T11:05:00.000Z",
  },
  {
    id: "item-basque-cake",
    restaurant_id: "rest-kumo-bake",
    category_id: "cat-desserts",
    name: "Burnt Basque Cheesecake",
    description:
      "Deeply caramelized creamy cheesecake slice served with bitter dark chocolate ganache.",
    price: 780,
    image_url:
      "https://images.pexels.com/photos/291528/pexels-photo-291528.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: true,
    created_at: "2026-12-06T11:00:00.000Z",
  },
  {
    id: "item-spanish-latte",
    restaurant_id: "rest-kumo-bake",
    category_id: "cat-desserts",
    name: "Iced Spanish Latte",
    description:
      "Double ristretto espresso poured over chilled milk and silky sweetened condensed cream.",
    price: 590,
    image_url:
      "https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: false,
    created_at: "2026-12-06T11:05:00.000Z",
  },
  {
    id: "item-oreo-shake",
    restaurant_id: "rest-kumo-bake",
    category_id: "cat-desserts",
    name: "Cookies & Cream Panda Shake",
    description:
      "Thick hand-spun monochrome milkshake crowned with crushed dark cocoa biscuit crumbs.",
    price: 680,
    image_url:
      "https://images.pexels.com/photos/103566/pexels-photo-103566.jpeg?auto=compress&cs=tinysrgb&w=900",
    is_available: true,
    is_popular: true,
    created_at: "2026-12-06T11:10:00.000Z",
  },
];
