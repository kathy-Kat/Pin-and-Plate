// Pin & Plate content. Edit this file to update categories and listings.

// Categories. "id" is the value used in each listing's "category" list below, so keep the two in step.
// "label" is what visitors see. "featured" categories appear on the homepage.
export const CATEGORIES = [
  {"id": "Café & Brunch", "label": "Cafés & Brunch", "tone": 1, "plate": "r17", "featured": true, "description": "Slow mornings, good coffee and all-day tables."},
  {"id": "Fine Dining", "label": "Fine Dining", "tone": 2, "plate": "r4", "featured": true, "description": "Considered menus for celebrations and long dinners."},
  {"id": "Rooftop Dining", "label": "Rooftops", "tone": 3, "plate": "r3", "featured": true, "description": "City views, open air and sundowners."},
  {"id": "Outdoor Dining", "label": "Outdoor Dining", "tone": 4, "plate": "r16", "featured": true, "description": "Gardens, terraces and tables in the shade."},
  {"id": "Hidden Gems", "label": "Hidden Gems", "tone": 5, "plate": "r2", "featured": true, "description": "Lesser-known places worth going out of your way for."},
  {"id": "Unique Experiences", "label": "Unique Experiences", "tone": 6, "plate": "r9", "featured": true, "description": "Live music, shared plates and settings with a story."},
  {"id": "Casual Dining", "label": "Casual Dining", "tone": 7, "plate": "r15", "featured": false, "description": "Easy, unfussy meals for any day of the week."}
];

// Price guide shown when a listing has a "priceLevel". Leave priceLevel out if you have not checked it.
export const PRICE_LEVELS = {"R": "Budget-friendly", "RR": "Moderate", "RRR": "Premium", "RRRR": "Luxury"};

// Listings.
// lat/lng place each pin on the map. "approx": true means the pin is near the place, not exact:
// check it on Google Maps, correct the numbers, then remove the "approx" line.
// "photo" is a direct image URL or a file such as "assets/images/marble.jpg" (landscape, at least 1200px wide).
export const starterRestaurants = [
  {
    "id": "r1",
    "lat": -26.14354,
    "lng": 28.03613,
    "name": "Marble Restaurant",
    "area": "Rosebank",
    "address": "Trumpet on Keyes, Keyes Avenue, Rosebank, Johannesburg, South Africa",
    "category": [
      "Rooftop Dining",
      "Fine Dining"
    ],
    "cuisine": "South African grill",
    "description": "Open-fire cooking and a stylish rooftop dining experience.",
    "photo": "https://images.unsplash.com/photo-1774946480409-645ab291d541?auto=format&fit=crop&w=800&q=70",
    "hidden": false
  },
  {
    "id": "r2",
    "lat": -26.20456,
    "lng": 28.05934,
    "name": "Living Room Jozi",
    "area": "Maboneng",
    "address": "20 Kruger Street, Maboneng, Johannesburg, South Africa",
    "category": [
      "Rooftop Dining",
      "Hidden Gems",
      "Outdoor Dining"
    ],
    "cuisine": "Café & bar",
    "description": "A plant-filled rooftop café-bar with an urban-jungle feel.",
    "photo": "https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?auto=format&fit=crop&w=800&q=70",
    "hidden": true
  },
  {
    "id": "r3",
    "lat": -26.10747,
    "lng": 28.05167,
    "name": "San Deck, Bar & Restaurant",
    "area": "Sandton",
    "address": "Sandton Sun, Alice Lane, Sandton, South Africa",
    "category": [
      "Rooftop Dining"
    ],
    "cuisine": "Grill & bar",
    "description": "A social rooftop deck for outdoor dining and sundowners.",
    "photo": "https://images.unsplash.com/photo-1493246318656-5bfd4cfb29b8?auto=format&fit=crop&w=800&q=70"
  },
  {
    "id": "r4",
    "lat": -25.77834,
    "lng": 28.25688,
    "name": "Pachas Restaurant",
    "area": "Hazelwood",
    "address": "The Club Centre, Dely Road, Hazelwood, Pretoria, South Africa",
    "category": [
      "Fine Dining"
    ],
    "cuisine": "Steakhouse & seafood",
    "description": "An established Pretoria restaurant for a special lunch or dinner.",
    "photo": "https://images.unsplash.com/photo-1706650616334-97875fae8521?auto=format&fit=crop&w=800&q=70"
  },
  {
    "id": "r5",
    "lat": -25.7701,
    "lng": 28.2366,
    "approx": true,
    "name": "Kream Restaurant Brooklyn",
    "area": "Pretoria",
    "address": "Brooklyn, Pretoria, South Africa",
    "category": [
      "Fine Dining"
    ],
    "cuisine": "Contemporary cuisine",
    "description": "An upmarket dining spot suitable for celebrations and special occasions.",
    "photo": "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=800&q=70"
  },
  {
    "id": "r6",
    "lat": -26.10765,
    "lng": 28.05482,
    "name": "Trumps Grillhouse & Butchery",
    "area": "Sandton",
    "address": "Nelson Mandela Square, Sandton, South Africa",
    "category": [
      "Casual Dining",
      "Fine Dining"
    ],
    "cuisine": "Steakhouse & grill",
    "description": "A well-known Sandton grillhouse in Nelson Mandela Square.",
    "photo": "https://images.unsplash.com/photo-1761138785048-9dae4abb0a0c?auto=format&fit=crop&w=800&q=70"
  },
  {
    "id": "r7",
    "lat": -26.17091,
    "lng": 28.03154,
    "name": "Flames Restaurant",
    "area": "Westcliff",
    "address": "Four Seasons Hotel The Westcliff, Jan Smuts Avenue, Johannesburg, South Africa",
    "category": [
      "Fine Dining",
      "Outdoor Dining"
    ],
    "cuisine": "Grill",
    "description": "Terrace dining with views over Johannesburg.",
    "photo": "https://images.unsplash.com/photo-1659100777438-abf898a1c47c?auto=format&fit=crop&w=800&q=70"
  },
  {
    "id": "r8",
    "lat": -26.14354,
    "lng": 28.03613,
    "name": "Momo Kuro",
    "area": "Rosebank",
    "address": "Keyes Art Mile, Rosebank, Johannesburg, South Africa",
    "category": [
      "Hidden Gems",
      "Unique Experiences"
    ],
    "cuisine": "Asian",
    "description": "An Asian restaurant in the Keyes Art Mile area.",
    "photo": "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=800&q=70",
    "hidden": true,
    "approx": true
  },
  {
    "id": "r9",
    "lat": -25.77595,
    "lng": 28.25559,
    "name": "Culture Club - Bar de Tapas",
    "area": "Hazelwood",
    "address": "16th Street, Hazelwood, Pretoria, South Africa",
    "category": [
      "Hidden Gems",
      "Unique Experiences"
    ],
    "cuisine": "Tapas",
    "description": "A shared-plates tapas restaurant in Pretoria's Hazelwood dining strip.",
    "photo": "https://images.unsplash.com/photo-1656423521731-9665583f100c?auto=format&fit=crop&w=800&q=70",
    "hidden": true
  },
  {
    "id": "r10",
    "lat": -25.793,
    "lng": 28.244,
    "approx": true,
    "name": "Prosopa Restaurant",
    "area": "Waterkloof Heights",
    "address": "Club Avenue, Waterkloof Heights, Pretoria, South Africa",
    "category": [
      "Hidden Gems",
      "Fine Dining"
    ],
    "cuisine": "Greek",
    "description": "A Greek restaurant in Pretoria East with a meze-led dining experience.",
    "photo": "https://images.unsplash.com/photo-1592417817098-8fd3d9eb14a5?auto=format&fit=crop&w=800&q=70",
    "hidden": true
  },
  {
    "id": "r11",
    "lat": -25.77201,
    "lng": 28.2335,
    "name": "tashas Brooklyn",
    "area": "Brooklyn",
    "address": "Brooklyn, Pretoria, South Africa",
    "category": [
      "Café & Brunch",
      "Casual Dining"
    ],
    "cuisine": "Café & all-day dining",
    "description": "A café-restaurant for breakfast, brunch, lunch and sweet treats.",
    "photo": "https://images.unsplash.com/photo-1459789034005-ba29c5783491?auto=format&fit=crop&w=800&q=70"
  },
  {
    "id": "r12",
    "lat": -26.1785,
    "lng": 28.134,
    "approx": true,
    "name": "The Ivy Garden",
    "area": "Bedfordview",
    "address": "The HQ Building, Bedfordview, Johannesburg, South Africa",
    "category": [
      "Rooftop Dining",
      "Outdoor Dining",
      "Hidden Gems"
    ],
    "cuisine": "Sushi, tapas & grill",
    "description": "A garden-inspired rooftop restaurant and cocktail bar.",
    "photo": "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=70",
    "hidden": true
  },
  {
    "id": "r13",
    "lat": -26.04956,
    "lng": 28.06157,
    "name": "Iris Garden",
    "area": "Rivonia",
    "address": "40 Wessel Road, Edenburg, Rivonia, Sandton, South Africa",
    "category": [
      "Café & Brunch",
      "Hidden Gems"
    ],
    "cuisine": "Patisserie & tea garden",
    "description": "A pretty tea garden known for its crêpe cakes, latte art and a rose-covered terrace.",
    "photo": "https://images.unsplash.com/photo-1532509334149-d2130d74253c?auto=format&fit=crop&w=800&q=70",
    "hidden": true
  },
  {
    "id": "r14",
    "lat": -25.999,
    "lng": 28.075,
    "approx": true,
    "name": "Wa Zen Japanese Cuisine",
    "area": "Kyalami",
    "address": "Wa Zen Japanese Cuisine, Kyalami, Midrand, South Africa",
    "category": [
      "Unique Experiences",
      "Casual Dining"
    ],
    "cuisine": "Japanese: sushi, ramen & teppanyaki",
    "description": "Modern Japanese cooking, from sushi and poke bowls to ramen and teriyaki.",
    "photo": "https://images.unsplash.com/photo-1751638583436-80d9885ce226?auto=format&fit=crop&w=800&q=70",
    "hidden": false
  },
  {
    "id": "r15",
    "lat": -26.14114,
    "lng": 28.01721,
    "name": "Kolonaki Greek Kouzina",
    "area": "Parkhurst",
    "address": "18 4th Avenue, corner 9th Street, Parkhurst, Johannesburg, South Africa",
    "category": [
      "Outdoor Dining",
      "Casual Dining"
    ],
    "cuisine": "Greek meze",
    "priceLevel": "RRR",
    "description": "Greek meze made for sharing, in a white Santorini-style house on the Parkhurst strip.",
    "photo": "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=800&q=70",
    "hidden": false
  },
  {
    "id": "r16",
    "lat": -26.0004,
    "lng": 27.98273,
    "approx": true,
    "name": "Buitengeluk",
    "area": "Fourways",
    "address": "Broadacres Lifestyle Centre, corner Valley & Cedar Roads, Fourways, South Africa",
    "category": [
      "Outdoor Dining",
      "Café & Brunch"
    ],
    "cuisine": "Farm-style breakfast & lunch",
    "description": "A Cape Dutch-style venue set in a rose garden, with farm-style breakfasts and lunches.",
    "photo": "https://images.unsplash.com/photo-1643856557143-09189e523fd6?auto=format&fit=crop&w=800&q=70",
    "hidden": false
  },
  {
    "id": "r17",
    "lat": -26.09053,
    "lng": 28.07766,
    "name": "Father Coffee Kramerville",
    "area": "Kramerville",
    "address": "19 Dartfield Road, Kramerville, Johannesburg, South Africa",
    "category": [
      "Café & Brunch"
    ],
    "cuisine": "Specialty coffee & bakery",
    "description": "A warehouse-sized roastery café with its own glass-walled bakery and serious baristas.",
    "photo": "https://images.unsplash.com/photo-1497636577773-f1231844b336?auto=format&fit=crop&w=800&q=70",
    "hidden": false
  },
  {
    "id": "r18",
    "lat": -26.1395,
    "lng": 27.9965,
    "approx": true,
    "name": "Market Kokoro",
    "area": "Linden",
    "address": "Market Kokoro, Linden, Johannesburg, South Africa",
    "category": [
      "Unique Experiences",
      "Hidden Gems"
    ],
    "cuisine": "Asian market, ramen & gimbap",
    "description": "An Asian grocery where you can build your own ramen bowl or grab gimbap and snacks.",
    "photo": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=70",
    "hidden": true
  },
  {
    "id": "r19",
    "lat": -26.128,
    "lng": 28.113,
    "approx": true,
    "name": "Schäffler's Under the Trees",
    "area": "Lyndhurst",
    "address": "28 Johannesburg Road, Lyndhurst, Johannesburg, South Africa",
    "category": [
      "Outdoor Dining",
      "Hidden Gems"
    ],
    "cuisine": "Garden café & pizza bar",
    "description": "A shady garden café inside a plant nursery, with homemade food, cakes and pizza.",
    "photo": "https://images.unsplash.com/photo-1622880833523-7cf1c0bd4296?auto=format&fit=crop&w=800&q=70",
    "hidden": true
  },
  {
    "id": "r20",
    "lat": -26.1451,
    "lng": 28.04224,
    "name": "Proud Mary",
    "area": "Rosebank",
    "address": "The Bank, 26 Cradock Avenue, Rosebank, Johannesburg, South Africa",
    "category": [
      "Café & Brunch",
      "Fine Dining"
    ],
    "cuisine": "All-day eatery & wine bar",
    "priceLevel": "RR",
    "description": "A glamorous mid-century-style all-day spot for brunch, small plates and wine.",
    "photo": "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?auto=format&fit=crop&w=800&q=70",
    "hidden": false
  },
  {
    "id": "r21",
    "lat": -25.945,
    "lng": 27.84,
    "approx": true,
    "name": "The Cradle Restaurant",
    "area": "Cradle of Humankind",
    "address": "R540 Kromdraai Road, Cradle of Humankind, South Africa",
    "category": [
      "Outdoor Dining",
      "Unique Experiences"
    ],
    "cuisine": "Bush bistro",
    "priceLevel": "RR",
    "description": "A bush-bistro with wide views over the Cradle of Humankind, lovely at sunset.",
    "photo": "https://images.unsplash.com/photo-1633634558059-3c9c10f33fce?auto=format&fit=crop&w=800&q=70",
    "hidden": false
  },
  {
    "id": "r22",
    "lat": -25.98509,
    "lng": 27.98495,
    "approx": true,
    "name": "The Marabi Club",
    "area": "Steyn City",
    "address": "City Centre, Steyn City, Midrand, South Africa",
    "category": [
      "Unique Experiences",
      "Fine Dining"
    ],
    "cuisine": "Dinner & live jazz",
    "description": "Joburg's much-loved basement jazz club, now reopened at Steyn City, with dinner and live music.",
    "photo": "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=800&q=70",
    "hidden": false
  }
];
