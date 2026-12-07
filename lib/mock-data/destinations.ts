import { Destination } from "../types";

export const DESTINATIONS: Destination[] = [
  {
    slug: "jaipur",
    name: "Jaipur",
    state: "Rajasthan",
    region: "North India",
    country: "India",
    category: "Heritage",
    tagline: "Rose-hued palaces, hilltop forts, and vibrant bazaar lanes.",
    overview:
      "Jaipur blends Rajputana grandeur with effortless warmth. From sunrise at Amber Fort to evening chai near Hawa Mahal, the Pink City rewards slow exploration through its stepwells, block-printing ateliers, and courtyard cafés.",
    image:
      "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1524230507669-5ff97982bb5e?auto=format&fit=crop&w=1000&q=80",
    ],
    bestTime: "October – March",
    idealDuration: "3–4 Days",
    estimatedBudget: {
      budget: "₹6,500 – ₹9,500",
      midRange: "₹14,000 – ₹22,000",
      luxury: "₹40,000+",
    },
    isPopular: true,
    isTrending: true,
    highlights: [
      "Sunrise ramparts at Amber Fort & Panna Meena ka Kund",
      "Artisan textiles and blue pottery in Johari & Bapu Bazaar",
      "Sunset views over the city from Nahargarh Fort",
    ],
    attractions: [
      {
        id: "jai-1",
        name: "Amber Fort",
        category: "Fort & Architecture",
        duration: "3 hours",
        entryFee: "₹100 (Indians) / ₹550 (Foreign)",
        description:
          "16th-century sandstone and marble citadel overlooking Maota Lake, famous for the mirror-inlaid Sheesh Mahal.",
        image:
          "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=900&q=80",
        bestTime: "8:00 AM – 10:30 AM",
        location: "Amer, Jaipur",
      },
      {
        id: "jai-2",
        name: "Hawa Mahal",
        category: "Landmark",
        duration: "1.5 hours",
        entryFee: "₹50 (Indians)",
        description:
          "Iconic five-storey honeycomb façade with 953 jharokha windows designed to catch cool breezes.",
        image:
          "https://images.unsplash.com/photo-1524230507669-5ff97982bb5e?auto=format&fit=crop&w=900&q=80",
        bestTime: "7:30 AM (Soft morning light)",
        location: "Badi Choupad, Old City",
      },
      {
        id: "jai-3",
        name: "Nahargarh Fort",
        category: "Viewpoint",
        duration: "2 hours",
        entryFee: "₹50 (Indians)",
        description:
          "Aravalli ridge fort offering sweeping panoramic views of Jaipur's illuminated grid at dusk.",
        image:
          "https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?auto=format&fit=crop&w=900&q=80",
        bestTime: "4:30 PM – 6:45 PM",
        location: "Krishna Nagar, Brahampuri",
      },
    ],
    foodRecommendations: [
      {
        name: "Dal Baati Churma",
        type: "Traditional Thali",
        description: "Crisp baked wheat baatis soaked in ghee with spiced lentils and sweet crushed churma.",
        whereToTry: "Chokhi Dhani or Spice Court, Civil Lines",
      },
      {
        name: "Pyaaz Kachori & Lassi",
        type: "Street Food",
        description: "Flaky, spiced onion-stuffed pastry paired with thick earthen-cup lassi.",
        whereToTry: "Rawat Mishthan Bhandar & Lassiwala, MI Road",
      },
    ],
    travelTips: [
      "Book a composite monument ticket at Amber Fort to cover Jantar Mantar, Hawa Mahal, and Nahargarh.",
      "Use Jaipur Metro or pre-booked cabs for Old City hops during peak afternoon traffic.",
      "Carry a light scarf and breathable cottons even in winter afternoons.",
    ],
  },
  {
    slug: "udaipur",
    name: "Udaipur",
    state: "Rajasthan",
    region: "North India",
    country: "India",
    category: "Heritage",
    tagline: "Marble palaces mirrored in serene Aravalli lakes.",
    overview:
      "Known as the City of Lakes, Udaipur moves at a gentler rhythm. Whitewashed havelis line Lake Pichola, rooftop dinners glow at dusk, and the surrounding Aravalli hills hide quiet monsoon palaces and artist villages.",
    image:
      "https://images.unsplash.com/photo-1571586474585-eb06b013a79d?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1695956353120-54ce5e91632b?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1703092289078-ff03b771237c?auto=format&fit=crop&w=1000&q=80",
    ],
    bestTime: "September – March",
    idealDuration: "3 Days",
    estimatedBudget: {
      budget: "₹7,500 – ₹11,000",
      midRange: "₹16,000 – ₹26,000",
      luxury: "₹50,000+",
    },
    isPopular: true,
    highlights: [
      "Sunset boat ride across Lake Pichola past Jag Mandir",
      "City Palace Museum & crystal gallery courtyards",
      "Evening folk performance at Bagore Ki Haveli",
    ],
    attractions: [
      {
        id: "uda-1",
        name: "City Palace Udaipur",
        category: "Palace & Museum",
        duration: "2.5 hours",
        entryFee: "₹350",
        description:
          "Sprawling lakeside palace complex featuring peacock mosaics, mirrored halls, and sweeping lake balconies.",
        image:
          "https://images.unsplash.com/photo-1695956353120-54ce5e91632b?auto=format&fit=crop&w=900&q=80",
        bestTime: "9:30 AM – 12:00 PM",
        location: "Old City, Udaipur",
      },
      {
        id: "uda-2",
        name: "Ambrai Ghat",
        category: "Lakefront",
        duration: "1 hour",
        entryFee: "₹10",
        description:
          "Quiet stone steps facing the City Palace and Taj Lake Palace, unforgettable at twilight.",
        image:
          "https://images.unsplash.com/photo-1703092289078-ff03b771237c?auto=format&fit=crop&w=900&q=80",
        bestTime: "5:30 PM – 7:00 PM",
        location: "Chandpole, Udaipur",
      },
    ],
    foodRecommendations: [
      {
        name: "Mewari Thali",
        type: "Regional Cuisine",
        description: "Gatte ki sabzi, ker sangri, bajra rotis, and saffron-infused desserts.",
        whereToTry: "Natraj Dining Hall or Ambrai Restaurant",
      },
    ],
    travelTips: [
      "Stay near Lal Ghat or Chandpole for walkable access to ghats and cafes.",
      "Book Bagore Ki Haveli's 7 PM Dharohar dance show tickets by 6 PM.",
    ],
  },
  {
    slug: "leh-ladakh",
    name: "Leh & Ladakh",
    state: "Ladakh",
    region: "Himalayas",
    country: "India",
    category: "Mountains",
    tagline: "High-altitude passes, cobalt lakes, and centuries-old gompas.",
    overview:
      "A high-desert wonderland of stark ochre mountains, fluttering prayer flags, and surreal blue lakes. Ladakh rewards patient acclimatization with some of the most dramatic road journeys on Earth.",
    image:
      "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1000&q=80",
    ],
    bestTime: "May – September",
    idealDuration: "6–8 Days",
    estimatedBudget: {
      budget: "₹18,000 – ₹25,000",
      midRange: "₹32,000 – ₹48,000",
      luxury: "₹75,000+",
    },
    isPopular: true,
    isTrending: true,
    highlights: [
      "Pangong Tso shifting from turquoise to deep indigo",
      "Nubra Valley sand dunes at Hunder & Diskit Monastery",
      "Morning chants at Thiksey Monastery",
    ],
    attractions: [
      {
        id: "leh-1",
        name: "Pangong Tso",
        category: "Alpine Lake",
        duration: "Half Day / Overnight",
        entryFee: "Inner Line Permit required",
        description:
          "High-altitude brackish lake at 4,225 m stretching across jagged Himalayan ridges.",
        image:
          "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=900&q=80",
        bestTime: "Morning & Sunset",
        location: "Changthang, Ladakh",
      },
      {
        id: "leh-2",
        name: "Thiksey Monastery",
        category: "Monastery",
        duration: "2 hours",
        entryFee: "₹50",
        description:
          "Twelve-storey Tibetan Buddhist monastery perched above the Indus Valley.",
        image:
          "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80",
        bestTime: "6:30 AM prayers",
        location: "Thiksey, 19 km from Leh",
      },
    ],
    foodRecommendations: [
      {
        name: "Thukpa & Tingmo",
        type: "Ladakhi Comfort",
        description: "Steaming hand-pulled noodle soup served with fluffy steamed bread.",
        whereToTry: "The Tibetan Kitchen, Leh Main Market",
      },
      {
        name: "Sea Buckthorn Juice",
        type: "Local Drink",
        description: "Vitamin-rich tart Himalayan berry refresher.",
        whereToTry: "Leh Organic Cafes",
      },
    ],
    travelTips: [
      "Keep Day 1 and Day 2 strictly for rest and hydration in Leh (3,500 m) to acclimatize.",
      "Carry postpaid Airtel or Jio SIMs; prepaid SIMs do not work in Ladakh.",
      "Download offline maps before leaving Leh town.",
    ],
  },
  {
    slug: "munnar-alleppey",
    name: "Munnar & Alleppey",
    state: "Kerala",
    region: "South India",
    country: "India",
    category: "Backwaters",
    tagline: "Emerald tea estates descending into tranquil palm-lined canals.",
    overview:
      "Kerala's classic hill-to-backwater pairing pairs misty Western Ghats tea slopes with slow houseboat afternoons along Vembanad Lake. Expect fresh cardamom air, spice gardens, and unhurried coastal hospitality.",
    image:
      "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "September – March",
    idealDuration: "4–5 Days",
    estimatedBudget: {
      budget: "₹11,000 – ₹15,000",
      midRange: "₹22,000 – ₹34,000",
      luxury: "₹55,000+",
    },
    isPopular: true,
    highlights: [
      "Sunrise over Kolukkumalai tea ridges",
      "Overnight kettuvallam houseboat cruise in Alleppey",
      "Kathakali & Kalaripayattu cultural evenings",
    ],
    attractions: [
      {
        id: "ker-1",
        name: "Alleppey Backwaters",
        category: "Waterways",
        duration: "Overnight / 5 hours",
        entryFee: "Shikara from ₹800 / Houseboat from ₹7,500",
        description:
          "Network of coconut-fringed lagoons, paddy fields below sea level, and quiet village canals.",
        image:
          "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=900&q=80",
        bestTime: "Late afternoon & dawn",
        location: "Alappuzha, Kerala",
      },
      {
        id: "ker-2",
        name: "Eravikulam National Park",
        category: "Nature & Wildlife",
        duration: "3 hours",
        entryFee: "₹200 (Indians)",
        description:
          "Rolling shola grasslands home to the endangered Nilgiri Tahr and sweeping valley mist.",
        image:
          "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=80",
        bestTime: "7:30 AM – 10:30 AM",
        location: "Munnar, Idukki",
      },
    ],
    foodRecommendations: [
      {
        name: "Appam & Vegetable Stew",
        type: "Kerala Breakfast",
        description: "Lacy fermented rice hoppers with mild coconut milk and curry-leaf stew.",
        whereToTry: "Saravana Bhavan Munnar & local toddy shops",
      },
    ],
    travelTips: [
      "Book a morning shikara boat in Alleppey alongside or instead of a large houseboat to explore narrow village canals.",
      "Pack a light rain jacket even in winter — Munnar mist turns into drizzle quickly.",
    ],
  },
  {
    slug: "rishikesh",
    name: "Rishikesh",
    state: "Uttarakhand",
    region: "Himalayan Foothills",
    country: "India",
    category: "Spiritual",
    tagline: "Ganga aarti at dusk, pine-scented trails, and Himalayan rapids.",
    overview:
      "Where the emerald Ganga emerges from the Shivalik hills, Rishikesh balances quiet riverside meditation with white-water rafting, suspension bridges, and bohemian cafes tucked into Tapovan.",
    image:
      "https://images.unsplash.com/photo-1606667544139-81e47935d769?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "February – May, Sept – Nov",
    idealDuration: "2–3 Days",
    estimatedBudget: {
      budget: "₹4,500 – ₹7,500",
      midRange: "₹11,000 – ₹18,000",
      luxury: "₹35,000+",
    },
    isTrending: true,
    highlights: [
      "Evening Ganga Aarti at Triveni Ghat & Parmarth Niketan",
      "16 km white-water rafting from Shivpuri",
      "Beatles Ashram (Chaurasi Kutia) forest walk",
    ],
    attractions: [
      {
        id: "ris-1",
        name: "Parmarth Niketan Ganga Aarti",
        category: "Spiritual",
        duration: "1.5 hours",
        entryFee: "Free",
        description:
          "Soulful sunset ceremony of oil lamps, Vedic chants, and mountain breeze along the river.",
        image:
          "https://images.unsplash.com/photo-1606667544139-81e47935d769?auto=format&fit=crop&w=900&q=80",
        bestTime: "5:30 PM – 6:45 PM",
        location: "Swarg Ashram, Rishikesh",
      },
    ],
    foodRecommendations: [
      {
        name: "Aloo Puri & Ayurvedic Bowls",
        type: "Vegetarian",
        description: "Rishikesh is strictly vegetarian and alcohol-free, with standout river-view cafes.",
        whereToTry: "Chotiwala & Little Buddha Cafe, Laxman Jhula",
      },
    ],
    travelTips: [
      "Stay in Tapovan for cafes and easy rafting pickups, or Swarg Ashram for quieter morning walks.",
      "Avoid rafting during peak monsoon (July–August) when the river closes.",
    ],
  },
  {
    slug: "south-goa",
    name: "South Goa",
    state: "Goa",
    region: "West Coast",
    country: "India",
    category: "Beaches",
    tagline: "Crescent coves, Portuguese-era lanes, and unhurried Konkan evenings.",
    overview:
      "Away from the northern party strip, South Goa offers quiet palm-backed beaches like Palolem and Agonda, heritage Latin quarters in Fontainhas, and spice-rich Goan fish curries by candlelight.",
    image:
      "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "November – February",
    idealDuration: "4 Days",
    estimatedBudget: {
      budget: "₹8,000 – ₹12,000",
      midRange: "₹18,000 – ₹28,000",
      luxury: "₹45,000+",
    },
    isPopular: true,
    highlights: [
      "Kayaking through Palolem's calm crescent bay",
      "Heritage walk in Fontainhas, Panaji",
      "Sunset cliff views at Cabo de Rama Fort",
    ],
    attractions: [
      {
        id: "goa-1",
        name: "Palolem Beach",
        category: "Beach",
        duration: "Half Day",
        entryFee: "Free",
        description:
          "Sheltered mile-long crescent bay lined with swaying palms and calm swimming waters.",
        image:
          "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80",
        bestTime: "7:00 AM & Sunset",
        location: "Canacona, South Goa",
      },
    ],
    foodRecommendations: [
      {
        name: "Goan Fish Curry & Poi",
        type: "Coastal",
        description: "Tangy coconut-kokum curry served with wood-fired Goan poi bread.",
        whereToTry: "Martin's Corner, Betalbatim & Dropadi, Palolem",
      },
    ],
    travelTips: [
      "Rent a scooter or pre-book a cab for Cabo de Rama and Cola Beach, as app taxis have limited coverage.",
      "Visit Dudhsagar Falls early morning via Jeep safari from Mollem.",
    ],
  },
  {
    slug: "hampi",
    name: "Hampi",
    state: "Karnataka",
    region: "South India",
    country: "India",
    category: "Heritage",
    tagline: "Boulder-strewn ruins of the Vijayanagara Empire beside the Tungabhadra.",
    overview:
      "A surreal landscape of giant granite boulders, ancient temple chariots, and banana plantations. Hampi feels like an open-air museum best explored by bicycle or moped at golden hour.",
    image:
      "https://images.unsplash.com/photo-1600100397608-f010f423b971?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "October – February",
    idealDuration: "2–3 Days",
    estimatedBudget: {
      budget: "₹4,500 – ₹7,000",
      midRange: "₹10,000 – ₹16,000",
      luxury: "₹30,000+",
    },
    isTrending: true,
    isHiddenGem: true,
    highlights: [
      "Sunrise from Matanga Hill over temple spires",
      "Stone Chariot & musical pillars at Vittala Temple",
      "Coracle ride across the Tungabhadra River",
    ],
    attractions: [
      {
        id: "ham-1",
        name: "Vittala Temple Complex",
        category: "UNESCO Heritage",
        duration: "2.5 hours",
        entryFee: "₹40 (Indians)",
        description:
          "Architectural pinnacle of Hampi featuring the iconic carved Stone Chariot and resonant pillars.",
        image:
          "https://images.unsplash.com/photo-1600100397608-f010f423b971?auto=format&fit=crop&w=900&q=80",
        bestTime: "8:30 AM – 11:00 AM",
        location: "Hampi, Vijayanagara",
      },
    ],
    foodRecommendations: [
      {
        name: "Jolada Rotti & Ennegayi",
        type: "North Karnataka",
        description: "Sorghum flatbread served with spiced stuffed brinjal curry and peanut chutney.",
        whereToTry: "Mango Tree Restaurant, Hampi Bazaar",
      },
    ],
    travelTips: [
      "Take the overnight train from Bengaluru to Hospet Junction (13 km from Hampi).",
      "Wear slip-on shoes for frequent temple visits and carry sun protection.",
    ],
  },
  {
    slug: "ziro-valley",
    name: "Ziro Valley",
    state: "Arunachal Pradesh",
    region: "Northeast India",
    country: "India",
    category: "Offbeat",
    tagline: "Pine-ringed paddy terraces and Apatani tribal heritage.",
    overview:
      "Tucked at 1,500 m in Arunachal Pradesh, Ziro is a serene bowl of emerald rice fields, bamboo groves, and sustainable Apatani villages where fish-and-paddy farming has thrived for centuries.",
    image:
      "https://images.unsplash.com/photo-1695827724182-742453f1ed59?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "March – May, Sept – Nov",
    idealDuration: "3–4 Days",
    estimatedBudget: {
      budget: "₹9,000 – ₹13,000",
      midRange: "₹16,000 – ₹24,000",
      luxury: "₹35,000+",
    },
    isHiddenGem: true,
    highlights: [
      "Walking tours through Hong & Hari Apatani villages",
      "Talle Valley Wildlife Sanctuary forest trails",
      "Local kiwi wine tasting & pine-hill sunsets",
    ],
    attractions: [
      {
        id: "zir-1",
        name: "Hong Village & Paddy Fields",
        category: "Cultural Village",
        duration: "2 hours",
        entryFee: "Free (Guided walk ₹500)",
        description:
          "One of Asia's largest tribal villages, renowned for geometric bamboo homes and terraced farms.",
        image:
          "https://images.unsplash.com/photo-1695827724182-742453f1ed59?auto=format&fit=crop&w=900&q=80",
        bestTime: "Morning",
        location: "Lower Subansiri, Ziro",
      },
    ],
    foodRecommendations: [
      {
        name: "Bamboo Shoot Thali",
        type: "Apatani Cuisine",
        description: "Steamed rice with fermented bamboo shoots, local greens, and smoked delicacies.",
        whereToTry: "Homestays in Old Ziro",
      },
    ],
    travelTips: [
      "Indian travellers require an Inner Line Permit (ILP) — apply online 5–7 days prior.",
      "Take the overnight Vistadome/express train from Guwahati to Naharlagun, then a 3-hour cab.",
    ],
  },
  {
    slug: "kaziranga",
    name: "Kaziranga",
    state: "Assam",
    region: "Northeast India",
    country: "India",
    category: "Wildlife",
    tagline: "Misty tall-grass floodplains home to the one-horned rhinoceros.",
    overview:
      "A UNESCO World Heritage sanctuary along the Brahmaputra River, Kaziranga shelters two-thirds of the world's great one-horned rhinoceroses alongside wild elephants, swamp deer, and vibrant birdlife.",
    image:
      "https://images.unsplash.com/photo-1535941339077-2dd1c7963098?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "November – April",
    idealDuration: "2–3 Days",
    estimatedBudget: {
      budget: "₹8,500 – ₹12,000",
      midRange: "₹16,000 – ₹25,000",
      luxury: "₹42,000+",
    },
    isHiddenGem: true,
    highlights: [
      "Dawn jeep safari in Central (Kohora) & Western (Bagori) ranges",
      "Assam tea estate walks near Hathikuli",
      "Brahmaputra river dolphin spotting",
    ],
    attractions: [
      {
        id: "kaz-1",
        name: "Kohora Central Range Safari",
        category: "Wildlife Safari",
        duration: "3 hours",
        entryFee: "₹2,200 per Jeep (shared)",
        description:
          "Classic elephant-grass grasslands and wetlands with frequent rhino and wild buffalo sightings.",
        image:
          "https://images.unsplash.com/photo-1535941339077-2dd1c7963098?auto=format&fit=crop&w=900&q=80",
        bestTime: "6:00 AM morning slot",
        location: "Kohora, Assam",
      },
    ],
    foodRecommendations: [
      {
        name: "Assamese Thali",
        type: "Regional",
        description: "Joha rice, khar, masor tenga (tangy fish curry), and pitika.",
        whereToTry: "Kaziranga Orchid Park & Resort kitchens",
      },
    ],
    travelTips: [
      "Book jeep safaris through your lodge 2–3 weeks in advance during December–February.",
      "Pack warm layers for early morning open-jeep rides.",
    ],
  },
  {
    slug: "varanasi",
    name: "Varanasi",
    state: "Uttar Pradesh",
    region: "North India",
    country: "India",
    category: "Spiritual",
    tagline: "Ancient riverfront ghats, dawn boat rides, and timeless lanes.",
    overview:
      "One of the world's oldest living cities, Varanasi unfolds along the crescent bend of the Ganga. Early morning rowboats drift past sandstone ghats while evening aartis fill Dashashwamedh with brass bells and incense.",
    image:
      "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "October – March",
    idealDuration: "2–3 Days",
    estimatedBudget: {
      budget: "₹4,500 – ₹7,000",
      midRange: "₹10,000 – ₹17,000",
      luxury: "₹35,000+",
    },
    isPopular: true,
    highlights: [
      "Sunrise wooden boat ride from Assi Ghat to Manikarnika",
      "Evening Ganga Aarti at Dashashwamedh Ghat",
      "Sarnath archaeological stupa and museum",
    ],
    attractions: [
      {
        id: "var-1",
        name: "Dashashwamedh Ghat",
        category: "Riverfront Ghat",
        duration: "2 hours",
        entryFee: "Free",
        description: "The vibrant heart of Varanasi's evening Ganga Aarti ceremony.",
        image:
          "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=900&q=80",
        bestTime: "5:45 PM – 7:15 PM",
        location: "Godowlia, Varanasi",
      },
    ],
    foodRecommendations: [
      {
        name: "Kachori Sabzi & Malaiyyo",
        type: "Morning Street Food",
        description: "Crisp spiced kachoris followed by winter saffron milk foam.",
        whereToTry: "Ram Bhandar & Thatheri Bazaar",
      },
    ],
    travelTips: [
      "Book a morning boat at Assi Ghat at 5:30 AM before crowds arrive.",
      "Walk the old galis on foot as autos cannot enter narrow ghat lanes.",
    ],
  },
  {
    slug: "agra",
    name: "Agra",
    state: "Uttar Pradesh",
    region: "North India",
    country: "India",
    category: "Heritage",
    tagline: "Marble symmetry at dawn and Mughal gardens along the Yamuna.",
    overview:
      "Beyond the Taj Mahal at sunrise, Agra rewards visitors with the red sandstone courtyards of Agra Fort, the quiet marble inlay of Itimad-ud-Daulah, and sunset reflections from Mehtab Bagh.",
    image:
      "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "October – March",
    idealDuration: "1–2 Days",
    estimatedBudget: {
      budget: "₹3,500 – ₹6,000",
      midRange: "₹8,500 – ₹15,000",
      luxury: "₹30,000+",
    },
    isPopular: true,
    highlights: [
      "Sunrise entry at Taj Mahal East Gate",
      "Agra Fort ramparts & Diwan-i-Khas",
      "Sunset across the Yamuna from Mehtab Bagh",
    ],
    attractions: [
      {
        id: "agr-1",
        name: "Taj Mahal",
        category: "UNESCO Monument",
        duration: "2.5 hours",
        entryFee: "₹50 + ₹200 Mausoleum (Indians)",
        description: "Ivory-white marble mausoleum glowing softly in early morning light.",
        image:
          "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80",
        bestTime: "6:00 AM",
        location: "Dharmapuri, Agra",
      },
    ],
    foodRecommendations: [
      {
        name: "Bedai & Agra Petha",
        type: "Local Classic",
        description: "Puffed spiced bread with potato curry and translucent ash-gourd sweets.",
        whereToTry: "Deviram Sweets & Panchhi Petha",
      },
    ],
    travelTips: [
      "Remember the Taj Mahal is closed every Friday.",
      "Take the Gatimaan Express from Delhi (1 hr 40 mins) for an easy day or overnight trip.",
    ],
  },
  {
    slug: "jaisalmer",
    name: "Jaisalmer",
    state: "Rajasthan",
    region: "West India",
    country: "India",
    category: "Heritage",
    tagline: "Golden sandstone fortresses and starlit Thar Desert dunes.",
    overview:
      "Rising like a mirage from the Thar Desert, Jaisalmer's living fort houses carved havelis, Jain temples, and rooftop cafes overlooking amber-tinted desert horizons.",
    image:
      "https://images.unsplash.com/photo-1775582910565-73284ec13440?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "November – February",
    idealDuration: "2–3 Days",
    estimatedBudget: {
      budget: "₹6,000 – ₹9,000",
      midRange: "₹14,000 – ₹22,000",
      luxury: "₹38,000+",
    },
    isTrending: true,
    highlights: [
      "Walking inside the living Sonar Quila fort",
      "Patwon Ki Haveli intricate jharokha facades",
      "Quiet Khuri sand dunes away from Sam crowds",
    ],
    attractions: [
      {
        id: "jais-1",
        name: "Jaisalmer Fort",
        category: "Living Fort",
        duration: "3 hours",
        entryFee: "Free (Palace Museum ₹100)",
        description: "UNESCO yellow-sandstone citadel glowing gold at sunset.",
        image:
          "https://images.unsplash.com/photo-1777816267923-53cafff3baae?auto=format&fit=crop&w=900&q=80",
        bestTime: "4:00 PM – 6:30 PM",
        location: "Fort Road, Jaisalmer",
      },
    ],
    foodRecommendations: [
      {
        name: "Ker Sangri & Ghotua Ladoo",
        type: "Desert Cuisine",
        description: "Tangy desert beans and berries cooked with Rajasthani spices.",
        whereToTry: "Trio Restaurant, Gandhi Chowk",
      },
    ],
    travelTips: [
      "Choose Khuri or non-touristy desert camps for genuine stargazing.",
      "Pack a warm jacket for desert nights between December and January.",
    ],
  },
  {
    slug: "jodhpur",
    name: "Jodhpur",
    state: "Rajasthan",
    region: "West India",
    country: "India",
    category: "Heritage",
    tagline: "Indigo-washed old quarters beneath mighty Mehrangarh Fort.",
    overview:
      "The Blue City pairs dramatic cliffside architecture at Mehrangarh with bustling Clock Tower spice markets, restored stepwells, and serene desert gardens at Mandore.",
    image:
      "https://images.unsplash.com/photo-1566873535350-a3f5d4a804b7?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "October – March",
    idealDuration: "2–3 Days",
    estimatedBudget: {
      budget: "₹5,500 – ₹8,500",
      midRange: "₹12,000 – ₹20,000",
      luxury: "₹42,000+",
    },
    highlights: [
      "Audio-guided tour of Mehrangarh Fort ramparts",
      "Toorji Ka Jhalra stepwell & Navchokiya blue lanes",
      "Spice shopping near Sardar Market Clock Tower",
    ],
    attractions: [
      {
        id: "jod-1",
        name: "Mehrangarh Fort",
        category: "Hilltop Fort",
        duration: "3 hours",
        entryFee: "₹200",
        description: "Towering 15th-century fortress perched 400 feet above the blue old town.",
        image:
          "https://images.unsplash.com/photo-1566873535350-a3f5d4a804b7?auto=format&fit=crop&w=900&q=80",
        bestTime: "9:00 AM",
        location: "Sodagaran Mohalla, Jodhpur",
      },
    ],
    foodRecommendations: [
      {
        name: "Mirchi Vada & Makhaniya Lassi",
        type: "Street Food",
        description: "Crisp chilli fritters paired with saffron-scented creamy lassi.",
        whereToTry: "Janta Sweet Home & Shri Mishrilal Hotel",
      },
    ],
    travelTips: [
      "Include the Mehrangarh audio guide—it's one of the best in India.",
      "Walk Navchokiya early morning for soft light on the blue houses.",
    ],
  },
  {
    slug: "spiti-valley",
    name: "Spiti Valley",
    state: "Himachal Pradesh",
    region: "Himalayas",
    country: "India",
    category: "Mountains",
    tagline: "Stark cold-desert cliffs, cliffside monasteries, and milky-way skies.",
    overview:
      "High in the trans-Himalayas, Spiti links remote mud-brick villages like Kibber, Langza, and Komic with 1,000-year-old Key Monastery and turquoise Chandratal Lake.",
    image:
      "https://images.unsplash.com/photo-1579531403068-8d6fd2b3f45d?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "June – September",
    idealDuration: "6–7 Days",
    estimatedBudget: {
      budget: "₹14,000 – ₹20,000",
      midRange: "₹26,000 – ₹38,000",
      luxury: "₹55,000+",
    },
    isHiddenGem: true,
    highlights: [
      "Key Monastery overlooking the Spiti River braid",
      "Chandratal crescent alpine lake camp",
      "Postcards from Hikkim—world's highest post office",
    ],
    attractions: [
      {
        id: "spi-1",
        name: "Key Monastery",
        category: "Monastery",
        duration: "2 hours",
        entryFee: "Free",
        description: "Tiered whitewashed gompa perched dramatically at 4,166 m.",
        image:
          "https://images.unsplash.com/photo-1617159156637-dfb8655c9f95?auto=format&fit=crop&w=900&q=80",
        bestTime: "Morning",
        location: "Kaza, Spiti Valley",
      },
    ],
    foodRecommendations: [
      {
        name: "Sea Buckthorn Tea & Momos",
        type: "Mountain Cafe",
        description: "Warming Himalayan berry tea and freshly steamed vegetable momos.",
        whereToTry: "The Himalayan Cafe, Kaza",
      },
    ],
    travelTips: [
      "Enter via Shimla–Kinnaur for gradual altitude gain rather than directly over Kunzum Pass.",
      "Carry sufficient cash; Kaza has the only reliable ATM.",
    ],
  },
  {
    slug: "manali",
    name: "Manali & Solang",
    state: "Himachal Pradesh",
    region: "Himalayas",
    country: "India",
    category: "Mountains",
    tagline: "Deodar pine forests, riverside cafes in Old Manali, and alpine passes.",
    overview:
      "Nestled in the Kullu Valley, Manali pairs cedar-shaded walks in Old Manali and Vashisht with high-mountain excursions through the Atal Tunnel into Lahaul.",
    image:
      "https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "March – June, Oct – Jan",
    idealDuration: "3–4 Days",
    estimatedBudget: {
      budget: "₹7,500 – ₹11,500",
      midRange: "₹15,000 – ₹24,000",
      luxury: "₹40,000+",
    },
    isPopular: true,
    highlights: [
      "Old Manali apple-orchard cafes & Manalsu river walks",
      "Atal Tunnel drive into Sissu waterfall valley",
      "Hadimba Devi cedar temple & Jogini Falls trek",
    ],
    attractions: [
      {
        id: "man-1",
        name: "Solang Valley & Sissu",
        category: "Alpine Valley",
        duration: "Half Day",
        entryFee: "Free",
        description: "Snow-rimmed meadows and glacial waterfalls accessible via Atal Tunnel.",
        image:
          "https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=900&q=80",
        bestTime: "8:30 AM – 1:00 PM",
        location: "Solang, Manali",
      },
    ],
    foodRecommendations: [
      {
        name: "Himachali Siddu & Trout",
        type: "Regional",
        description: "Steamed walnut-stuffed wheat bread and fresh Beas river trout.",
        whereToTry: "Johnson's Cafe & Cafe 1947",
      },
    ],
    travelTips: [
      "Stay in Old Manali or Naggar instead of Mall Road for quieter mountain views.",
      "Take overnight Volvo buses from Delhi ISBT or fly into Bhuntar.",
    ],
  },
  {
    slug: "darjeeling",
    name: "Darjeeling",
    state: "West Bengal",
    region: "East India",
    country: "India",
    category: "Mountains",
    tagline: "Misty heritage tea slopes, toy trains, and Kanchenjunga sunrises.",
    overview:
      "Perched along a winding Eastern Himalayan ridge, Darjeeling blends colonial-era bakeries and Tibetan monasteries with sweeping views of Mount Kanchenjunga.",
    image:
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "March – May, Oct – Dec",
    idealDuration: "3–4 Days",
    estimatedBudget: {
      budget: "₹7,000 – ₹10,500",
      midRange: "₹14,000 – ₹22,000",
      luxury: "₹38,000+",
    },
    highlights: [
      "First-flush tasting at Happy Valley Tea Estate",
      "UNESCO Darjeeling Himalayan Railway joyride",
      "Dawn glow on Kanchenjunga from Tiger Hill",
    ],
    attractions: [
      {
        id: "dar-1",
        name: "Batasia Loop & Ghum Monastery",
        category: "Heritage Rail",
        duration: "2 hours",
        entryFee: "₹50 (Toy train extra)",
        description: "Spiral railway loop framed by manicured gardens and Himalayan peaks.",
        image:
          "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80",
        bestTime: "Morning",
        location: "Ghum, Darjeeling",
      },
    ],
    foodRecommendations: [
      {
        name: "Keventers Breakfast & Pork/Veg Momos",
        type: "Heritage Cafe",
        description: "Iconic terrace platters and steaming Nepali-Tibetan dumplings.",
        whereToTry: "Keventers & Kunga Restaurant, Gandhi Road",
      },
    ],
    travelTips: [
      "Book Toy Train tickets on IRCTC at least 3 weeks ahead.",
      "Keep a warm fleece handy even in spring evenings.",
    ],
  },
  {
    slug: "sundarbans",
    name: "Sundarbans",
    state: "West Bengal",
    region: "East India",
    country: "India",
    category: "Wildlife",
    tagline: "Tidal mangrove creeks, estuarine wildlife, and quiet riverboats.",
    overview:
      "The world's largest mangrove delta is a tranquil labyrinth of tidal rivers, watchtowers, spotted deer, estuarine crocodiles, and bird-rich mudflats just south of Kolkata.",
    image:
      "https://images.unsplash.com/photo-1659961455216-cd912271fc11?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "November – March",
    idealDuration: "2–3 Days",
    estimatedBudget: {
      budget: "₹6,500 – ₹9,500",
      midRange: "₹12,000 – ₹19,000",
      luxury: "₹32,000+",
    },
    isHiddenGem: true,
    highlights: [
      "Full-day wooden boat cruise through Sudhanyakhali & Dobanki",
      "Canopy walk above mangrove creeks",
      "Kingfisher & saltwater crocodile spotting at low tide",
    ],
    attractions: [
      {
        id: "sun-1",
        name: "Dobanki Watchtower & Canopy Walk",
        category: "Wildlife Reserve",
        duration: "3 hours",
        entryFee: "Permit via boat operator",
        description: "Elevated walkway winding above dense tidal mangrove forest.",
        image:
          "https://images.unsplash.com/photo-1659961455216-cd912271fc11?auto=format&fit=crop&w=900&q=80",
        bestTime: "Early morning tide",
        location: "Gosaba, Sundarbans",
      },
    ],
    foodRecommendations: [
      {
        name: "Bengali River Fish & Mustard Thali",
        type: "Regional",
        description: "Freshly cooked bhapa ilish or chingri malai curry prepared onboard.",
        whereToTry: "Eco-lodges in Bali Island or boat kitchens",
      },
    ],
    travelTips: [
      "Carry binoculars—kingfishers and brahminy kites are everywhere.",
      "Travel from Kolkata via Canning or Godkhali jetty early morning.",
    ],
  },
  {
    slug: "shillong-cherrapunji",
    name: "Shillong & Sohra",
    state: "Meghalaya",
    region: "Northeast India",
    country: "India",
    category: "Offbeat",
    tagline: "Living root bridges, limestone caves, and emerald canyon waterfalls.",
    overview:
      "Meghalaya's Khasi Hills pair Shillong's pine-lined cafes and live music scene with Sohra's misty cliffs, double-decker root bridges in Nongriat, and crystal Umngot River.",
    image:
      "https://images.unsplash.com/photo-1609276804051-8c5e906cc430?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "October – May",
    idealDuration: "4–5 Days",
    estimatedBudget: {
      budget: "₹10,000 – ₹15,000",
      midRange: "₹19,000 – ₹28,000",
      luxury: "₹45,000+",
    },
    isTrending: true,
    highlights: [
      "Trek to Nongriat Double-Decker Living Root Bridge",
      "Boating on glass-clear Umngot River in Dawki",
      "Laitlum Canyons & Nohkalikai Falls",
    ],
    attractions: [
      {
        id: "shi-1",
        name: "Nongriat Living Root Bridge",
        category: "Bio-Architecture",
        duration: "Half Day trek",
        entryFee: "₹50",
        description: "Centuries-old suspension bridge woven from living rubber-fig roots.",
        image:
          "https://images.unsplash.com/photo-1609276804051-8c5e906cc430?auto=format&fit=crop&w=900&q=80",
        bestTime: "Start by 7:30 AM",
        location: "Tyrna Village, Sohra",
      },
    ],
    foodRecommendations: [
      {
        name: "Jadoh & Dohneiiong",
        type: "Khasi Cuisine",
        description: "Aromatic red-rice dish cooked with local black sesame and herbs.",
        whereToTry: "Trattoria, Police Bazar Shillong",
      },
    ],
    travelTips: [
      "Wear sturdy grip shoes for the 3,500 stone steps down to Nongriat.",
      "Visit Dawki between November and March for the clearest emerald water.",
    ],
  },
  {
    slug: "tawang",
    name: "Tawang",
    state: "Arunachal Pradesh",
    region: "Northeast India",
    country: "India",
    category: "Mountains",
    tagline: "Snow-rimmed Sela Pass, prayer flags, and India's largest monastery.",
    overview:
      "Set at 3,000 metres in western Arunachal, Tawang is a high-mountain sanctuary of glacial lakes, crisp pine air, and the 17th-century Tawang Monastery.",
    image:
      "https://images.unsplash.com/photo-1776834831114-77b5616f09cb?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "March – May, Sept – Nov",
    idealDuration: "5–6 Days",
    estimatedBudget: {
      budget: "₹12,000 – ₹17,000",
      midRange: "₹22,000 – ₹32,000",
      luxury: "₹48,000+",
    },
    isHiddenGem: true,
    highlights: [
      "Crossing Sela Pass (4,170 m) & frozen Sela Lake",
      "Morning chants at 400-year-old Tawang Monastery",
      "Sangti Valley black-necked crane habitat en route",
    ],
    attractions: [
      {
        id: "taw-1",
        name: "Tawang Monastery",
        category: "Monastery",
        duration: "2.5 hours",
        entryFee: "Free",
        description: "Dramatic hilltop monastery complex overlooking the Tawang Chu valley.",
        image:
          "https://images.unsplash.com/photo-1776834831114-77b5616f09cb?auto=format&fit=crop&w=900&q=80",
        bestTime: "Morning",
        location: "Tawang Town",
      },
    ],
    foodRecommendations: [
      {
        name: "Thukpa & Zan",
        type: "Monpa Cuisine",
        description: "Hearty millet porridge and hand-pulled noodle soups.",
        whereToTry: "Dragon Restaurant, Old Market Tawang",
      },
    ],
    travelTips: [
      "Apply for your Arunachal Inner Line Permit (ILP) online before departure.",
      "Break the Guwahati–Tawang drive with an overnight stop in Dirang.",
    ],
  },
  {
    slug: "andaman-islands",
    name: "Andaman Islands",
    state: "Andaman & Nicobar",
    region: "Islands",
    country: "India",
    category: "Beaches",
    tagline: "Powder-white coral coves, turquoise reefs, and bioluminescent kayaks.",
    overview:
      "Across Havelock and Neil Islands, dense tropical rainforests meet calm aquamarine lagoons ideal for beginner scuba diving, snorkeling, and unhurried beach cycling.",
    image:
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "November – April",
    idealDuration: "5–6 Days",
    estimatedBudget: {
      budget: "₹18,000 – ₹25,000",
      midRange: "₹32,000 – ₹46,000",
      luxury: "₹75,000+",
    },
    isPopular: true,
    highlights: [
      "Sunset at Radhanagar Beach (Havelock)",
      "Coral reef snorkeling at Elephant & Bharatpur Beach",
      "Night bioluminescence kayaking in mangroves",
    ],
    attractions: [
      {
        id: "and-1",
        name: "Radhanagar Beach",
        category: "Beach",
        duration: "Half Day",
        entryFee: "Free",
        description: "Silky white-sand crescent framed by towering mahua trees.",
        image:
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
        bestTime: "4:00 PM – Sunset",
        location: "Swaraj Dweep (Havelock)",
      },
    ],
    foodRecommendations: [
      {
        name: "Grilled Reef Fish & Coconut Curry",
        type: "Island Seafood",
        description: "Fresh catch grilled with lime, garlic, and Andaman spices.",
        whereToTry: "Something Different & Full Moon Cafe",
      },
    ],
    travelTips: [
      "Book Makruzz or Nautika inter-island ferries 2–3 weeks in advance.",
      "Avoid planning flights out of Port Blair on the same morning as your ferry.",
    ],
  },
  {
    slug: "gokarna",
    name: "Gokarna",
    state: "Karnataka",
    region: "South India",
    country: "India",
    category: "Beaches",
    tagline: "Cliffside coastal trails linking crescent bays and quiet temple lanes.",
    overview:
      "A laid-back Konkan coast town where ancient temple streets give way to rocky headlands connecting Kudle, Om, Half Moon, and Paradise beaches.",
    image:
      "https://images.unsplash.com/photo-1506953823976-52e1fdc0149a?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "October – March",
    idealDuration: "3 Days",
    estimatedBudget: {
      budget: "₹5,000 – ₹8,000",
      midRange: "₹11,000 – ₹17,000",
      luxury: "₹28,000+",
    },
    isTrending: true,
    highlights: [
      "5-beach coastal cliff trek from Belekan to Kudle",
      "Sunset chai overlooking Om Beach",
      "Day trip to Mirjan Fort & Yana Caves",
    ],
    attractions: [
      {
        id: "gok-1",
        name: "Om Beach & Kudle Trail",
        category: "Coastal Trek",
        duration: "3 hours",
        entryFee: "Free",
        description: "Scenic headland footpath linking golden crescent coves.",
        image:
          "https://images.unsplash.com/photo-1506953823976-52e1fdc0149a?auto=format&fit=crop&w=900&q=80",
        bestTime: "4:00 PM – 6:30 PM",
        location: "Gokarna Coast",
      },
    ],
    foodRecommendations: [
      {
        name: "Neer Dosa & Coastal Thali",
        type: "Konkan",
        description: "Delicate rice crepes served with coconut chutney and spiced curries.",
        whereToTry: "Namaste Cafe & Prema Restaurant",
      },
    ],
    travelTips: [
      "Overnight trains or sleeper buses from Bengaluru/Mumbai are the easiest way in.",
      "Carry a torch if walking cliff paths after sunset.",
    ],
  },
  {
    slug: "coorg",
    name: "Coorg",
    state: "Karnataka",
    region: "South India",
    country: "India",
    category: "Mountains",
    tagline: "Shade-grown coffee estates, misty Western Ghats ridges, and waterfalls.",
    overview:
      "Kodagu's rolling hills wrap homestays in pepper vines, cardamom, and Arabica blossoms—ideal for slow mornings, Mandalpatti jeep rides, and Dubare river walks.",
    image:
      "https://images.unsplash.com/photo-1491497895121-1334fc14d8c9?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "October – April",
    idealDuration: "3 Days",
    estimatedBudget: {
      budget: "₹7,000 – ₹10,500",
      midRange: "₹15,000 – ₹23,000",
      luxury: "₹45,000+",
    },
    highlights: [
      "Coffee estate walk & roast tasting in Madikeri",
      "Sunrise above the clouds at Mandalpatti Peak",
      "Namdroling Golden Temple in Bylakuppe",
    ],
    attractions: [
      {
        id: "coo-1",
        name: "Mandalpatti Viewpoint",
        category: "Hilltop",
        duration: "2.5 hours",
        entryFee: "₹50 (Jeep extra)",
        description: "Wind-swept Western Ghats ridge surrounded by mist-filled valleys.",
        image:
          "https://images.unsplash.com/photo-1491497895121-1334fc14d8c9?auto=format&fit=crop&w=900&q=80",
        bestTime: "6:30 AM – 9:00 AM",
        location: "Madikeri, Kodagu",
      },
    ],
    foodRecommendations: [
      {
        name: "Kadambuttu & Pandi Curry",
        type: "Kodava Cuisine",
        description: "Steamed rice balls served with aromatic dark-spiced Kodava curries.",
        whereToTry: "Coorg Cuisine, Madikeri",
      },
    ],
    travelTips: [
      "Stay inside a working coffee plantation homestay rather than town center.",
      "5–6 hour drive from Bengaluru via Mysuru Expressway.",
    ],
  },
  {
    slug: "pondicherry",
    name: "Pondicherry",
    state: "Puducherry",
    region: "South India",
    country: "India",
    category: "Beaches",
    tagline: "Mustard-yellow French Quarter lanes, croissants, and rocky promenades.",
    overview:
      "Where Tamil heritage meets Franco-Mediterranean courtyards, Pondicherry invites early morning promenade walks, bicycle rides through White Town, and tranquil afternoons in Auroville.",
    image:
      "https://images.unsplash.com/photo-1675611249831-42af581aec8d?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "October – March",
    idealDuration: "2–3 Days",
    estimatedBudget: {
      budget: "₹6,000 – ₹9,000",
      midRange: "₹13,000 – ₹20,000",
      luxury: "₹35,000+",
    },
    highlights: [
      "Sunrise walk along Rock Beach Promenade",
      "Bougainvillea-draped streets of White Town",
      "Artisan bakeries & Auroville Matrimandir gardens",
    ],
    attractions: [
      {
        id: "pon-1",
        name: "White Town & Promenade",
        category: "Heritage Quarter",
        duration: "3 hours",
        entryFee: "Free",
        description: "Tree-lined grid of colonial villas, boutiques, and sea-facing cafes.",
        image:
          "https://images.unsplash.com/photo-1675611249831-42af581aec8d?auto=format&fit=crop&w=900&q=80",
        bestTime: "7:00 AM & Evening",
        location: "White Town, Puducherry",
      },
    ],
    foodRecommendations: [
      {
        name: "Almond Croissant & Creole Curry",
        type: "Bakery & Franco-Tamil",
        description: "Flaky morning pastries and coconut-scented Pondicherry seafood.",
        whereToTry: "Baker Street & Villa Shanti",
      },
    ],
    travelTips: [
      "Rent a bicycle or e-bike to explore White Town and Serenity Beach.",
      "Book Auroville Matrimandir inner-chamber viewing 3–4 days ahead online.",
    ],
  },
  {
    slug: "madurai",
    name: "Madurai & Rameswaram",
    state: "Tamil Nadu",
    region: "South India",
    country: "India",
    category: "Spiritual",
    tagline: "Sculpted Dravidian gopurams, filter coffee, and Pamban sea bridges.",
    overview:
      "Tamil Nadu's cultural heart pairs the soaring colourful towers of Meenakshi Amman Temple with island-hopping across the dramatic Pamban railway bridge to Rameswaram.",
    image:
      "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "October – March",
    idealDuration: "3 Days",
    estimatedBudget: {
      budget: "₹5,500 – ₹8,500",
      midRange: "₹12,000 – ₹18,000",
      luxury: "₹30,000+",
    },
    highlights: [
      "Meenakshi Amman Temple thousand-pillar hall",
      "Pamban Bridge ocean crossing to Rameswaram",
      "Dhanushkodi ghost-town coastal spit",
    ],
    attractions: [
      {
        id: "mad-1",
        name: "Meenakshi Amman Temple",
        category: "Dravidian Temple",
        duration: "2.5 hours",
        entryFee: "Free (Special darshan ₹100)",
        description: "Monumental temple complex crowned with 14 intricately painted gopurams.",
        image:
          "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80",
        bestTime: "6:30 AM",
        location: "Madurai Main",
      },
    ],
    foodRecommendations: [
      {
        name: "Jigarthanda & Kari Dosa",
        type: "Madurai Special",
        description: "Chilled almond-gum milk drink and crisp multi-layered dosas.",
        whereToTry: "Famous Jigarthanda & Konar Mess",
      },
    ],
    travelTips: [
      "Phones and cameras must be left at temple lockers before entering Meenakshi Temple.",
      "Drive to Dhanushkodi early morning before noon glare.",
    ],
  },
  {
    slug: "khajuraho",
    name: "Khajuraho",
    state: "Madhya Pradesh",
    region: "Central India",
    country: "India",
    category: "Heritage",
    tagline: "Sandstone temple spires and nearby Panna tiger reserve safaris.",
    overview:
      "A serene UNESCO town in Bundelkhand where 10th-century Chandela sandstone temples stand amidst manicured lawns, minutes from Ken River gorges and Panna forests.",
    image:
      "https://images.unsplash.com/photo-1651927059928-156e0a1d49d8?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "October – March",
    idealDuration: "2 Days",
    estimatedBudget: {
      budget: "₹5,000 – ₹8,000",
      midRange: "₹11,000 – ₹18,000",
      luxury: "₹32,000+",
    },
    isHiddenGem: true,
    highlights: [
      "Western Group of Temples at golden hour",
      "Raneh Falls volcanic canyon",
      "Panna National Park morning jeep safari",
    ],
    attractions: [
      {
        id: "kha-1",
        name: "Western Group of Temples",
        category: "UNESCO Heritage",
        duration: "3 hours",
        entryFee: "₹40 (Indians)",
        description: "Masterwork of Nagara-style sandstone sculpture and towering shikharas.",
        image:
          "https://images.unsplash.com/photo-1651927059928-156e0a1d49d8?auto=format&fit=crop&w=900&q=80",
        bestTime: "7:30 AM or 4:30 PM",
        location: "Sevagram, Khajuraho",
      },
    ],
    foodRecommendations: [
      {
        name: "Bundelkhandi Thali",
        type: "Regional",
        description: "Simple rustic wheat rotis, spiced lentils, and seasonal greens.",
        whereToTry: "Raja Cafe, opposite Western Temples",
      },
    ],
    travelTips: [
      "Hire an ASI-certified guide for rich mythological context on the carvings.",
      "Combine easily with Orchha on the Vande Bharat rail route from Delhi.",
    ],
  },
  {
    slug: "jim-corbett",
    name: "Jim Corbett",
    state: "Uttarakhand",
    region: "Himalayan Foothills",
    country: "India",
    category: "Wildlife",
    tagline: "Sal-forest riverbeds, Himalayan foothills, and dawn tiger safaris.",
    overview:
      "India's oldest national park stretches across the Ramganga river valley in Kumaon—offering Dhikala grassland stays, birding walks, and misty morning safaris.",
    image:
      "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "November – June",
    idealDuration: "2–3 Days",
    estimatedBudget: {
      budget: "₹7,500 – ₹11,000",
      midRange: "₹16,000 – ₹25,000",
      luxury: "₹45,000+",
    },
    highlights: [
      "Dhikala & Bijrani morning jeep safaris",
      "Ramganga river suspension bridge & gharials",
      "Over 600 species of Himalayan & foothill birds",
    ],
    attractions: [
      {
        id: "jim-1",
        name: "Dhikala & Bijrani Zones",
        category: "Tiger Reserve",
        duration: "3.5 hours",
        entryFee: "Permits from ₹4,500/jeep",
        description: "Expansive chaurs (grasslands) and sal forests along the Ramganga.",
        image:
          "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=900&q=80",
        bestTime: "6:00 AM",
        location: "Ramnagar, Uttarakhand",
      },
    ],
    foodRecommendations: [
      {
        name: "Kumaoni Thali",
        type: "Hill Cuisine",
        description: "Bhatt ki churkani (black soybean curry) and mandua roti.",
        whereToTry: "Forest lodges near Marchula",
      },
    ],
    travelTips: [
      "Book official Corbett permits on the Uttarakhand forest portal 45 days prior.",
      "Take the Ranikhet Express overnight train from Delhi to Ramnagar.",
    ],
  },
  {
    slug: "rann-of-kutch",
    name: "Rann of Kutch",
    state: "Gujarat",
    region: "West India",
    country: "India",
    category: "Offbeat",
    tagline: "Endless white salt flats under full-moon skies and Kutchi crafts.",
    overview:
      "Every winter, the seasonal marshland of Kutch dries into a crystalline salt desert stretching to the horizon—paired with artisan mud-bhunga villages and Dholavira ruins.",
    image:
      "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "November – February",
    idealDuration: "3 Days",
    estimatedBudget: {
      budget: "₹8,000 – ₹12,000",
      midRange: "₹16,000 – ₹26,000",
      luxury: "₹42,000+",
    },
    isHiddenGem: true,
    highlights: [
      "Full-moon walk across the Great White Rann",
      "Nirona Rogan art & Bhujodi weaving studios",
      "Harappan excavations at Dholavira",
    ],
    attractions: [
      {
        id: "ran-1",
        name: "Great Rann of Kutch",
        category: "Salt Desert",
        duration: "3 hours",
        entryFee: "₹100 permit",
        description: "Hexagonal white salt crust glowing pink at sunset and silver at moonrise.",
        image:
          "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=900&q=80",
        bestTime: "4:30 PM – Moonrise",
        location: "Dhordo, Kutch",
      },
    ],
    foodRecommendations: [
      {
        name: "Kutchi Dabeli & Bajra Rotlo",
        type: "Gujarati",
        description: "Spiced potato bun with pomegranate and millet flatbread with white butter.",
        whereToTry: "Bhuj street stalls & Hodka village homestays",
      },
    ],
    travelTips: [
      "Book Hodka or Gandhi nu Gam homestays for authentic bhunga architecture.",
      "Drive the scenic Road to Heaven across Khavda–Dholavira.",
    ],
  },
  {
    slug: "kashmir-valley",
    name: "Kashmir Valley",
    state: "Jammu & Kashmir",
    region: "Himalayas",
    country: "India",
    category: "Mountains",
    tagline: "Cedar houseboats on Dal Lake, saffron meadows, and alpine Pahalgam.",
    overview:
      "From wooden shikaras gliding past floating vegetable gardens in Srinagar to pine valleys in Pahalgam and Gulmarg's gondola slopes, Kashmir shifts palette with every season.",
    image:
      "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1200&q=80",
    gallery: [],
    bestTime: "April – October, Dec – Feb",
    idealDuration: "5–6 Days",
    estimatedBudget: {
      budget: "₹14,000 – ₹20,000",
      midRange: "₹26,000 – ₹40,000",
      luxury: "₹65,000+",
    },
    isPopular: true,
    highlights: [
      "Dawn shikara ride through Dal & Nigeen lakes",
      "Betaab & Aru Valley riverside walks in Pahalgam",
      "Gulmarg Gondola Phase 2 above Apharwat snowline",
    ],
    attractions: [
      {
        id: "kas-1",
        name: "Dal & Nigeen Lakes",
        category: "Alpine Lake",
        duration: "Half Day",
        entryFee: "Shikara from ₹700/hr",
        description: "Mirror-calm Himalayan lakes dotted with carved walnut houseboats.",
        image:
          "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=900&q=80",
        bestTime: "6:00 AM – 8:30 AM",
        location: "Srinagar",
      },
    ],
    foodRecommendations: [
      {
        name: "Kahwa & Kashmiri Wazwan",
        type: "Kashmiri",
        description: "Saffron-almond green tea and slow-simmered aromatic Kashmiri dishes.",
        whereToTry: "Ahdoos & Chai Jaai, Srinagar",
      },
    ],
    travelTips: [
      "Carry a postpaid SIM (Airtel/Jio/BSNL) as prepaid connections from outside J&K do not work.",
      "Book Gulmarg Gondola Phase 1 & 2 tickets weeks in advance online.",
    ],
  },
];

export const DESTINATION_CATEGORIES = [
  "All",
  "Mountains",
  "Beaches",
  "Heritage",
  "Spiritual",
  "Backwaters",
  "Wildlife",
  "Offbeat",
] as const;
