-- FOoD Seed Data (Supabase PostgreSQL)
-- Run after schema.sql.

insert into public.categories (name, slug, sort_order) values
  ('Burgers', 'burgers', 1),
  ('Pizza', 'pizza', 2),
  ('Asian & Wok', 'asian-wok', 3),
  ('Desi Grill', 'desi-grill', 4),
  ('Fried Chicken', 'fried-chicken', 5),
  ('Desserts & Coffee', 'desserts-coffee', 6),
  ('Bowls & Salads', 'bowls-salads', 7)
on conflict (slug) do nothing;

insert into public.restaurants (name, slug, description, cuisine_type, address, phone, image_url, rating, delivery_fee, delivery_time_est, is_open, is_featured) values
  ('Bamboo Burger Co.', 'bamboo-burger-co', 'Double-seared smash burgers on black-sesame brioche, hand-cut fries, and house monochrome aioli.', 'Burgers', '14 Gulberg Main Blvd, Lahore', '+92 300 1112233', 'https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=1200', 4.8, 120, '20–30 min', true, true),
  ('Obsidian Pizza Lab', 'obsidian-pizza-lab', 'Slow-fermented 48-hour sourdough pizzas blistered in a stone oven with fresh basil and mozzarella.', 'Pizza', '22 Clifton Block 4, Karachi', '+92 300 2223344', 'https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg?auto=compress&cs=tinysrgb&w=1200', 4.9, 150, '25–35 min', true, true),
  ('Panda Wok & Noodles', 'panda-wok-noodles', 'Wok-hei stir-fried noodles, rich ramen bowls, and crispy handmade dumplings served piping hot.', 'Asian & Wok', 'F-7 Markaz, Islamabad', '+92 300 3334455', 'https://images.pexels.com/photos/884600/pexels-photo-884600.jpeg?auto=compress&cs=tinysrgb&w=1200', 4.7, 130, '25–40 min', true, true),
  ('Charcoal & Co. Grill', 'charcoal-co-grill', 'Smoky live-charcoal tikkas, fragrant dum biryani, and garlic naan baked to order.', 'Desi Grill', '89 MM Alam Road, Lahore', '+92 300 4445566', 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=1200', 4.8, 100, '30–45 min', true, true),
  ('Crisp Club Kitchen', 'crisp-club-kitchen', 'Extra-crunchy buttermilk fried chicken tenders, loaded waffle fries, and signature dipping sauces.', 'Fried Chicken', '45 Bahadurabad, Karachi', '+92 300 5556677', 'https://images.pexels.com/photos/60616/fried-chicken-chicken-fried-crunchy-60616.jpeg?auto=compress&cs=tinysrgb&w=1200', 4.6, 110, '20–30 min', true, false),
  ('Kumo Bake & Brew', 'kumo-bake-brew', 'Artisanal cheesecakes, dark chocolate brownies, iced lattes, and boba milk teas.', 'Desserts & Coffee', 'Kohsar Market, Islamabad', '+92 300 6667788', 'https://images.pexels.com/photos/291528/pexels-photo-291528.jpeg?auto=compress&cs=tinysrgb&w=1200', 4.9, 90, '15–25 min', true, true)
on conflict (slug) do nothing;

-- Note: After inserting restaurants/categories, add menu items by referencing their slugs:
insert into public.menu_items (restaurant_id, category_id, name, description, price, image_url, is_available, is_popular)
select r.id, c.id, v.name, v.description, v.price, v.image_url, v.is_available, v.is_popular
from (values
  ('bamboo-burger-co', 'burgers', 'Classic Panda Smash', 'Double smashed beef patties, aged cheddar, caramelized onions, pickles, and signature FOoD sauce.', 950, 'https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=900', true, true),
  ('bamboo-burger-co', 'burgers', 'Truffle Mushroom Melt', 'Roasted cremini mushrooms, Swiss cheese, black pepper aioli on toasted brioche.', 1150, 'https://images.pexels.com/photos/1199957/pexels-photo-1199957.jpeg?auto=compress&cs=tinysrgb&w=900', true, false),
  ('bamboo-burger-co', 'burgers', 'Spicy Crunch Chicken Burger', 'Buttermilk crispy thigh glazed in chili honey, slaw, and jalapeño mayo.', 850, 'https://images.pexels.com/photos/2983101/pexels-photo-2983101.jpeg?auto=compress&cs=tinysrgb&w=900', true, true),
  ('bamboo-burger-co', 'fried-chicken', 'Black Pepper Loaded Fries', 'Crisp skin-on fries topped with cheddar sauce, grilled onions, and cracked black pepper.', 520, 'https://images.pexels.com/photos/1583884/pexels-photo-1583884.jpeg?auto=compress&cs=tinysrgb&w=900', true, false),
  ('obsidian-pizza-lab', 'pizza', 'Margherita Classica', 'San Marzano tomato sauce, fior di latte mozzarella, fresh basil, and extra-virgin olive oil.', 1450, 'https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg?auto=compress&cs=tinysrgb&w=900', true, true),
  ('obsidian-pizza-lab', 'pizza', 'Smoked Pepperoni Pie', 'Double beef pepperoni cups, mozzarella, chili flakes, and hot honey drizzle.', 1750, 'https://images.pexels.com/photos/2147491/pexels-photo-2147491.jpeg?auto=compress&cs=tinysrgb&w=900', true, true),
  ('obsidian-pizza-lab', 'pizza', 'Truffle Bianca Pizza', 'White garlic cream base, wild mushrooms, caramelized shallots, parmesan, and arugula.', 1850, 'https://images.pexels.com/photos/708587/pexels-photo-708587.jpeg?auto=compress&cs=tinysrgb&w=900', true, false),
  ('obsidian-pizza-lab', 'bowls-salads', 'Charred Caesar Salad', 'Crisp romaine, shaved parmesan, garlic sourdough croutons, and lemon-pepper dressing.', 790, 'https://images.pexels.com/photos/1211887/pexels-photo-1211887.jpeg?auto=compress&cs=tinysrgb&w=900', true, false),
  ('panda-wok-noodles', 'asian-wok', 'Black Garlic Ramen', 'Rich savory broth, springy wheat noodles, jammy soft-boiled egg, scallions, and chili crisp.', 1280, 'https://images.pexels.com/photos/884600/pexels-photo-884600.jpeg?auto=compress&cs=tinysrgb&w=900', true, true),
  ('panda-wok-noodles', 'asian-wok', 'Wok-Tossed Chicken Chow Mein', 'High-heat noodles with tender chicken strips, snap peas, cabbage, and roasted sesame soy.', 980, 'https://images.pexels.com/photos/2347311/pexels-photo-2347311.jpeg?auto=compress&cs=tinysrgb&w=900', true, false),
  ('panda-wok-noodles', 'asian-wok', 'Steamed Bamboo Dumplings', 'Six handmade chicken and chive dumplings served with black vinegar chili dip.', 760, 'https://images.pexels.com/photos/2098134/pexels-photo-2098134.jpeg?auto=compress&cs=tinysrgb&w=900', true, true),
  ('charcoal-co-grill', 'desi-grill', 'Charcoal Malai Boti Platter', 'Creamy charcoal-grilled boneless chicken skewers with mint chutney and warm garlic naan.', 1350, 'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=900', true, true),
  ('charcoal-co-grill', 'desi-grill', 'Royal Dum Chicken Biryani', 'Layered saffron basmati rice, spiced chicken, crispy fried onions, and cool raita.', 890, 'https://images.pexels.com/photos/12737656/pexels-photo-12737656.jpeg?auto=compress&cs=tinysrgb&w=900', true, true),
  ('charcoal-co-grill', 'desi-grill', 'Seekh Kebab Wrap', 'Smoky minced beef kebabs rolled in flaky paratha with onion rings and green chutney.', 640, 'https://images.pexels.com/photos/461198/pexels-photo-461198.jpeg?auto=compress&cs=tinysrgb&w=900', true, false),
  ('crisp-club-kitchen', 'fried-chicken', 'Crunch Box (4 pc Tenders)', 'Four golden buttermilk tenders, crinkle fries, slaw, and choice of two house dips.', 1120, 'https://images.pexels.com/photos/60616/fried-chicken-chicken-fried-crunchy-60616.jpeg?auto=compress&cs=tinysrgb&w=900', true, true),
  ('crisp-club-kitchen', 'fried-chicken', 'Honey Sriracha Wings (8 pc)', 'Crisp double-fried wings tossed in sticky sweet-heat glaze and white sesame seeds.', 980, 'https://images.pexels.com/photos/2338407/pexels-photo-2338407.jpeg?auto=compress&cs=tinysrgb&w=900', true, false),
  ('kumo-bake-brew', 'desserts-coffee', 'Burnt Basque Cheesecake', 'Velvety caramelized top cheesecake slice served with bitter dark chocolate drizzle.', 780, 'https://images.pexels.com/photos/291528/pexels-photo-291528.jpeg?auto=compress&cs=tinysrgb&w=900', true, true),
  ('kumo-bake-brew', 'desserts-coffee', 'Iced Spanish Latte', 'Double espresso poured over cold milk and subtle sweetened condensed cream.', 590, 'https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=900', true, false),
  ('kumo-bake-brew', 'desserts-coffee', 'Oreo Cookies & Cream Shake', 'Thick hand-spun monochrome milkshake topped with crushed dark cocoa biscuit.', 680, 'https://images.pexels.com/photos/103566/pexels-photo-103566.jpeg?auto=compress&cs=tinysrgb&w=900', true, true)
) as v(r_slug, c_slug, name, description, price, image_url, is_available, is_popular)
join public.restaurants r on r.slug = v.r_slug
join public.categories c on c.slug = v.c_slug;
