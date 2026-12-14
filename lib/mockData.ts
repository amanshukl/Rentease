// lib/mockData.ts
// Rich local fallback/mock data - loaded when MongoDB is offline or not yet seeded.

export interface MockProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: 'furniture' | 'appliance';
  subcategory: string;
  monthlyRent: number;
  securityDeposit: number;
  images: string[];
  features: string[];
  dimensions?: string;
  brand?: string;
  condition: 'new' | 'like-new' | 'good';
  availableStock: number;
  totalStock: number;
  city: string;
  serviceableCities: string[];
  isTrending: boolean;
  isActive: boolean;
}

const DEFAULT_SERVICEABLE_CITIES = [
  'Delhi',
  'Noida',
  'Ghaziabad',
  'Gurugram',
  'Bengaluru',
  'Mumbai',
  'Hyderabad',
  'Pune',
  'Chennai',
];

const RAW_MOCK_PRODUCTS: Array<Omit<MockProduct, 'serviceableCities' | 'isTrending'> & {
  serviceableCities?: string[];
  isTrending?: boolean;
}> = [
  // ── Furniture ──────────────────────────────────────────────────────────────
  {
    _id: 'mock-bed-01',
    name: 'King Size Bed with Premium Mattress',
    slug: 'king-size-bed-with-premium-mattress',
    description:
      'Luxurious king-size wooden bed featuring a solid walnut frame and an included high-density foam mattress. Perfect for creating an opulent bedroom retreat with built-in headboard storage and refined craftsmanship.',
    category: 'furniture',
    subcategory: 'Bed',
    monthlyRent: 1299,
    securityDeposit: 2500,
    images: [
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80',
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80',
    ],
    features: ['Solid hardwood frame', 'HD foam mattress included', 'Headboard storage', 'Anti-skid leg pads', 'Easy assembly'],
    dimensions: '78 × 72 × 36 inches',
    brand: 'WoodenStreet',
    condition: 'new',
    availableStock: 9,
    totalStock: 10,
    city: 'Bangalore',
    isActive: true,
  },
  {
    _id: 'mock-sofa-01',
    name: '3-Seater Fabric Sofa',
    slug: '3-seater-fabric-sofa',
    description:
      'Elegant 3-seater sofa upholstered in premium fabric with high-resilience foam cushions. Perfect for living rooms, it combines modern aesthetics with exceptional comfort for daily relaxation.',
    category: 'furniture',
    subcategory: 'Sofa',
    monthlyRent: 899,
    securityDeposit: 2000,
    images: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80',
      'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800&q=80',
      'https://images.unsplash.com/photo-1491926626787-62db157af940?w=800&q=80',
    ],
    features: ['Premium fabric upholstery', 'High-resilience foam', 'Wooden legs', 'Removable cushion covers', 'Stain-resistant fabric'],
    dimensions: '72 × 32 × 34 inches',
    brand: 'UrbanLadder',
    condition: 'new',
    availableStock: 7,
    totalStock: 8,
    city: 'Mumbai',
    isActive: true,
  },
  {
    _id: 'mock-table-01',
    name: '4-Seater Dining Table Set',
    slug: '4-seater-dining-table-set',
    description:
      'Compact 4-seater dining table set in engineered wood with a contemporary design. Includes 4 matching chairs with cushioned seats, ideal for apartments and cozy dining areas.',
    category: 'furniture',
    subcategory: 'Table',
    monthlyRent: 599,
    securityDeposit: 1500,
    images: [
      'https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=800&q=80',
    ],
    features: ['Engineered wood', '4 cushioned chairs included', 'Scratch-resistant top', 'Compact footprint', 'Easy to clean'],
    dimensions: '48 × 30 × 30 inches',
    brand: 'HomeTown',
    condition: 'new',
    availableStock: 11,
    totalStock: 12,
    city: 'Delhi',
    isActive: true,
  },
  {
    _id: 'mock-desk-01',
    name: 'Ergonomic Study Desk',
    slug: 'ergonomic-study-desk',
    description:
      'Spacious modern study desk featuring a keyboard tray, integrated cable management, and two deep storage drawers. Designed to maximize productivity with a minimalist aesthetic for home offices.',
    category: 'furniture',
    subcategory: 'Desk',
    monthlyRent: 399,
    securityDeposit: 800,
    images: [
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&q=80',
      'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&q=80',
    ],
    features: ['Keyboard tray', 'Cable management', 'Two storage drawers', 'Adjustable feet', 'Scratch-resistant surface'],
    dimensions: '48 × 24 × 30 inches',
    brand: 'IKEA',
    condition: 'new',
    availableStock: 14,
    totalStock: 15,
    city: 'Hyderabad',
    isActive: true,
  },
  {
    _id: 'mock-chair-01',
    name: 'Ergonomic Office Chair',
    slug: 'ergonomic-office-chair',
    description:
      'High-back ergonomic office chair with lumbar support, adjustable armrests, and a breathable mesh back. Engineered for extended work sessions at home or in the office.',
    category: 'furniture',
    subcategory: 'Chair',
    monthlyRent: 349,
    securityDeposit: 700,
    images: [
      '/images/products/ergonomic-office-chair.jpg',
      'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=800&q=80',
      'https://images.unsplash.com/photo-1541558869434-2840d308329a?w=800&q=80',
    ],
    features: ['Lumbar support', 'Adjustable armrests', 'Breathable mesh back', '360° swivel', 'Gas lift height adjustment'],
    dimensions: '26 × 26 × 48 inches',
    brand: 'GreenSoul',
    condition: 'like-new',
    availableStock: 9,
    totalStock: 10,
    city: 'Pune',
    isActive: true,
  },
  {
    _id: 'mock-bookshelf-01',
    name: '5-Tier Ladder Bookshelf',
    slug: '5-tier-ladder-bookshelf',
    description:
      'Open-design 5-tier bookshelf crafted from engineered wood in a stylish ladder profile. Provides generous storage while adding a modern accent to any living space or home office.',
    category: 'furniture',
    subcategory: 'Bookshelf',
    monthlyRent: 249,
    securityDeposit: 500,
    images: [
      '/images/products/bookshelf.jpg',
    ],
    features: ['5 spacious shelves', 'Ladder-style design', 'Wall-mount anchor', 'Anti-topple safety', '50 kg weight capacity'],
    dimensions: '30 × 12 × 72 inches',
    brand: 'DeckUp',
    condition: 'new',
    availableStock: 11,
    totalStock: 12,
    city: 'Chennai',
    isActive: true,
  },
  {
    _id: 'mock-wardrobe-01',
    name: '3-Door Wardrobe with Mirror',
    slug: '3-door-wardrobe-with-mirror',
    description:
      'Spacious 3-door wardrobe featuring a full-length mirror panel, multiple adjustable shelves, and a hanging rod. Premium laminate finish resists scratches and everyday wear.',
    category: 'furniture',
    subcategory: 'Wardrobe',
    monthlyRent: 799,
    securityDeposit: 1500,
    images: [
      '/images/products/wardrobe.jpg',
    ],
    features: ['Full-length mirror', 'Multiple shelves', 'Hanging rod', 'Drawer unit', 'Soft-close hinges'],
    dimensions: '48 × 21 × 75 inches',
    brand: 'Godrej',
    condition: 'like-new',
    availableStock: 5,
    totalStock: 6,
    city: 'Bangalore',
    isActive: true,
  },
  {
    _id: 'mock-bed-02',
    name: 'Single Bed with Mattress',
    slug: 'single-bed-with-mattress',
    description:
      'Sturdy single bed with a powder-coated metal frame and a high-quality foam mattress. Ideal for students and guest rooms—affordable, durable, and easy to assemble.',
    category: 'furniture',
    subcategory: 'Bed',
    monthlyRent: 699,
    securityDeposit: 1200,
    images: [
      'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80',
      'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=80',
      'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=800&q=80',
    ],
    features: ['Metal frame', 'Powder-coated finish', 'Mattress included', 'Under-bed clearance', 'Easy assembly'],
    dimensions: '75 × 36 × 18 inches',
    brand: 'FurnitureKraft',
    condition: 'new',
    availableStock: 13,
    totalStock: 14,
    city: 'Mumbai',
    isActive: true,
  },

  // ── Appliances ─────────────────────────────────────────────────────────────
  {
    _id: 'mock-fridge-01',
    name: 'Samsung 253L Frost-Free Refrigerator',
    slug: 'samsung-253l-frost-free-refrigerator',
    description:
      'Samsung 253-litre frost-free double-door refrigerator with Digital Inverter Technology for whisper-quiet, energy-efficient operation. Keeps food fresh longer with All-Around Cooling.',
    category: 'appliance',
    subcategory: 'Refrigerator',
    monthlyRent: 799,
    securityDeposit: 2000,
    images: [
      '/images/products/double-door-fridge.jpg',
    ],
    features: ['Digital inverter compressor', 'Frost-free technology', 'Convertible 5-in-1 modes', 'Anti-bacterial gasket', '3-star energy rating'],
    dimensions: '55 × 64 × 164 cm',
    brand: 'Samsung',
    condition: 'new',
    availableStock: 7,
    totalStock: 8,
    city: 'Delhi',
    isActive: true,
  },
  {
    _id: 'mock-wm-01',
    name: 'LG 7kg Front-Load Washing Machine',
    slug: 'lg-7kg-front-load-washing-machine',
    description:
      'LG 7kg fully automatic front-loading washing machine with 6 Motion Direct Drive technology for a thorough yet gentle wash on every fabric type.',
    category: 'appliance',
    subcategory: 'Washing Machine',
    monthlyRent: 699,
    securityDeposit: 1800,
    images: [
      'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800&q=80',
    ],
    features: ['6 Motion DD technology', 'Smart diagnosis via app', 'Baby-care cycle', 'Allergy-care steam wash', '5-star energy rating'],
    dimensions: '60 × 55 × 85 cm',
    brand: 'LG',
    condition: 'new',
    availableStock: 6,
    totalStock: 7,
    city: 'Hyderabad',
    isActive: true,
  },
  {
    _id: 'mock-tv-01',
    name: 'Mi 43-inch Full HD Smart TV',
    slug: 'mi-43-inch-full-hd-smart-tv',
    description:
      'Xiaomi 43-inch Full HD smart TV with Android TV OS, built-in Chromecast, and Dolby Audio. Vivid crystal-clear display for an immersive home-theatre experience.',
    category: 'appliance',
    subcategory: 'TV',
    monthlyRent: 599,
    securityDeposit: 1500,
    images: [
      'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800&q=80',
      'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=800&q=80',
    ],
    features: ['Full HD 1080p', 'Android TV + Chromecast', 'Dolby Audio + DTS-HD', '20W stereo speakers', '3 HDMI + 2 USB ports'],
    dimensions: '96 × 57 × 8 cm',
    brand: 'Xiaomi',
    condition: 'like-new',
    availableStock: 9,
    totalStock: 10,
    city: 'Pune',
    isActive: true,
  },
  {
    _id: 'mock-ac-01',
    name: 'Voltas 1.5 Ton 3-Star Split AC',
    slug: 'voltas-1-5-ton-3-star-split-ac',
    description:
      'Voltas 1.5-ton split AC with copper condenser and multi-stage filtration. Delivers powerful, even cooling for rooms up to 180 sq ft with energy-saving Turbo mode.',
    category: 'appliance',
    subcategory: 'AC',
    monthlyRent: 999,
    securityDeposit: 3000,
    images: [
      '/images/products/split-ac.jpg',
    ],
    features: ['Copper condenser', 'Multi-stage filtration', 'Turbo cooling mode', 'Sleep mode', 'Anti-dust filter'],
    dimensions: '95 × 30 × 21 cm (indoor unit)',
    brand: 'Voltas',
    condition: 'new',
    availableStock: 4,
    totalStock: 5,
    city: 'Chennai',
    isActive: true,
  },
  {
    _id: 'mock-microwave-01',
    name: 'Samsung 28L Convection Microwave',
    slug: 'samsung-28l-convection-microwave',
    description:
      'Samsung 28-litre convection microwave with Tandoor Technology and Slim Fry. Cook, bake, grill, and reheat—everything in one versatile countertop appliance.',
    category: 'appliance',
    subcategory: 'Microwave',
    monthlyRent: 299,
    securityDeposit: 600,
    images: [
      '/images/products/convection-microwave.jpg',
    ],
    features: ['Convection + Grill + Solo modes', 'Tandoor technology', 'Slim Fry', 'Ceramic enamel cavity', 'Auto cook programs'],
    dimensions: '52 × 48 × 31 cm',
    brand: 'Samsung',
    condition: 'new',
    availableStock: 11,
    totalStock: 12,
    city: 'Bangalore',
    isActive: true,
  },
  {
    _id: 'mock-ro-01',
    name: 'Kent Grand RO Water Purifier',
    slug: 'kent-grand-ro-water-purifier',
    description:
      'Kent Grand RO+UV+UF water purifier with TDS controller. Multi-stage purification delivers safe, mineral-enriched drinking water directly at your tap.',
    category: 'appliance',
    subcategory: 'Water Purifier',
    monthlyRent: 349,
    securityDeposit: 800,
    images: [
      '/images/products/water-purifier.jpg',
    ],
    features: ['RO + UV + UF purification', 'TDS controller', '8L storage tank', 'Auto shut-off', 'Filter change alert'],
    dimensions: '39 × 26 × 53 cm',
    brand: 'Kent',
    condition: 'new',
    availableStock: 9,
    totalStock: 10,
    city: 'Mumbai',
    isActive: true,
  },
  {
    _id: 'mock-geyser-01',
    name: 'Havells Instanio 3L Instant Geyser',
    slug: 'havells-instanio-3l-instant-geyser',
    description:
      'Havells 3-litre instant water heater with colour-changing LED temperature indicator. Compact, stylish, and energy-efficient for kitchen and bathroom use.',
    category: 'appliance',
    subcategory: 'Geyser',
    monthlyRent: 249,
    securityDeposit: 500,
    images: [
      '/images/products/geyser.jpg',
    ],
    features: ['Instant heating', 'LED temperature indicator', 'ISI certified', 'Rust-proof body', '5-year tank warranty'],
    dimensions: '29 × 19 × 29 cm',
    brand: 'Havells',
    condition: 'like-new',
    availableStock: 7,
    totalStock: 8,
    city: 'Delhi',
    isActive: true,
  },
  {
    _id: 'mock-fridge-02',
    name: 'Whirlpool 190L Single-Door Refrigerator',
    slug: 'whirlpool-190l-single-door-refrigerator',
    description:
      'Whirlpool 190-litre single-door refrigerator with Intellisense Inverter Technology. Budget-friendly and energy-efficient—perfect for bachelors and couples.',
    category: 'appliance',
    subcategory: 'Refrigerator',
    monthlyRent: 599,
    securityDeposit: 1500,
    images: [
      '/images/products/single-door-fridge.jpg',
    ],
    features: ['Intellisense inverter', 'Stabilizer-free operation', 'Honey comb moisture lock', '3-star energy rating', 'Wide voltage range'],
    dimensions: '52 × 57 × 130 cm',
    brand: 'Whirlpool',
    condition: 'new',
    availableStock: 8,
    totalStock: 9,
    city: 'Hyderabad',
    isActive: true,
  },
];

export const MOCK_PRODUCTS: MockProduct[] = RAW_MOCK_PRODUCTS.map((product, index) => ({
  ...product,
  serviceableCities: product.serviceableCities ?? DEFAULT_SERVICEABLE_CITIES,
  isTrending: product.isTrending ?? index < 8,
}));

// Analytics fallback data
export const MOCK_ANALYTICS = {
  totalProducts: MOCK_PRODUCTS.length,
  totalOrders: 47,
  activeRentals: 34,
  totalRevenue: 892400,
  monthlyRecurringRevenue: 68900,
  pendingTickets: 5,
  totalUsers: 128,
  utilizationRate: 74.2,
  avgResolutionTime: 14.5,
  retentionRate: 62.5,
  revenueByCity: {
    Bangalore: 24500,
    Mumbai: 16200,
    Delhi: 11800,
    Hyderabad: 8400,
    Pune: 4900,
    Chennai: 3100,
  },
  recentOrders: [
    { _id: 'mock-ord-1', user: { name: 'Priya Sharma', email: 'priya@example.com' }, items: [{ productName: 'King Size Bed with Premium Mattress' }], totalMonthlyRent: 1299, status: 'active', createdAt: new Date(Date.now() - 86400000).toISOString() },
    { _id: 'mock-ord-2', user: { name: 'Rahul Verma', email: 'rahul@example.com' }, items: [{ productName: '3-Seater Fabric Sofa' }], totalMonthlyRent: 899, status: 'active', createdAt: new Date(Date.now() - 172800000).toISOString() },
    { _id: 'mock-ord-3', user: { name: 'Anjali Singh', email: 'anjali@example.com' }, items: [{ productName: 'Samsung 253L Frost-Free Refrigerator' }], totalMonthlyRent: 799, status: 'pending', createdAt: new Date(Date.now() - 259200000).toISOString() },
    { _id: 'mock-ord-4', user: { name: 'Karan Mehta', email: 'karan@example.com' }, items: [{ productName: 'Mi 43-inch Full HD Smart TV' }], totalMonthlyRent: 599, status: 'active', createdAt: new Date(Date.now() - 345600000).toISOString() },
    { _id: 'mock-ord-5', user: { name: 'Sneha Patel', email: 'sneha@example.com' }, items: [{ productName: 'Ergonomic Office Chair' }], totalMonthlyRent: 349, status: 'completed', createdAt: new Date(Date.now() - 432000000).toISOString() },
  ],
};

// Testimonials
export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Priya Sharma',
    role: 'Software Engineer, Bangalore',
    rentedItem: 'Rented: 1BHK Living & Bedroom Combo',
    avatar: 'https://i.pravatar.cc/80?img=1',
    rating: 5,
    text: 'RentEase made furnishing my new apartment a breeze. I saved over ₹1.5 lakh upfront and got premium furniture delivered in just 2 days. The quality is incredible!',
  },
  {
    id: 2,
    name: 'Rahul Verma',
    role: 'MBA Student, Mumbai',
    rentedItem: 'Rented: Study Desk + Ergonomic Chair',
    avatar: 'https://i.pravatar.cc/80?img=3',
    rating: 5,
    text: 'As a student, buying furniture wasn\'t an option. RentEase gave me a fully furnished room for just ₹2,500/month. The maintenance support is also super responsive.',
  },
  {
    id: 3,
    name: 'Anjali Nair',
    role: 'Product Manager, Hyderabad',
    rentedItem: 'Rented: Fridge + Washing Machine',
    avatar: 'https://i.pravatar.cc/80?img=5',
    rating: 5,
    text: 'I relocated 3 times in 2 years for work. With RentEase, I just returned the furniture and rented new stuff at the new city. No hassle, no losses. Absolutely love it!',
  },
];

// Category images for homepage
export const CATEGORY_IMAGES: Record<string, string> = {
  Beds: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&q=80',
  Sofas: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80',
  Tables: 'https://images.unsplash.com/photo-1577140917170-285929fb55b7?w=600&q=80',
  Chairs: '/images/products/ergonomic-office-chair.jpg',
  Refrigerators: '/images/products/double-door-fridge.jpg',
  'Washing Machines': 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=600&q=80',
  TVs: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600&q=80',
  ACs: '/images/products/split-ac.jpg',
};
