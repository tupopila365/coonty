import { ImageSourcePropType } from 'react-native';
import { DietaryTag, MenuCategory, MenuItem } from '../context/AppContext';

export const IMAGES = {
  heroCatering: require('../../assets/images/hero-catering.jpg') as ImageSourcePropType,
  aboutTable: require('../../assets/images/about-table.jpg') as ImageSourcePropType,
  cakesDesserts: require('../../assets/images/cakes-desserts.jpg') as ImageSourcePropType,
  individualMeals: require('../../assets/images/individual-meals.jpg') as ImageSourcePropType,
};

export interface TrustPillar {
  id: string;
  label: string;
  icon: 'leaf-outline' | 'restaurant-outline' | 'heart-outline' | 'star-outline';
}

export const TRUST_PILLARS: TrustPillar[] = [
  { id: 'fresh', label: 'Fresh\nIngredients', icon: 'leaf-outline' },
  { id: 'chefs', label: 'Expert\nChefs', icon: 'restaurant-outline' },
  { id: 'custom', label: 'Customizable\nMenus', icon: 'heart-outline' },
  { id: 'service', label: '5-Star\nService', icon: 'star-outline' },
];

export interface AboutHighlight {
  id: string;
  title: string;
  icon: 'leaf-outline' | 'ribbon-outline' | 'layers-outline' | 'time-outline';
  tone: 'sage' | 'warm';
}

export const ABOUT_HIGHLIGHTS: AboutHighlight[] = [
  { id: 'local', title: 'Fresh & Local\nIngredients', icon: 'leaf-outline', tone: 'sage' },
  { id: 'team', title: 'Creative\nCulinary Team', icon: 'ribbon-outline', tone: 'warm' },
  { id: 'packages', title: 'Flexible Packages\nfor Every Budget', icon: 'layers-outline', tone: 'warm' },
  { id: 'delivery', title: 'On-Time\nDelivery', icon: 'time-outline', tone: 'warm' },
];

export interface ServiceCardItem {
  id: string;
  title: string;
  description: string;
  image: ImageSourcePropType;
  accentColor: string;
  actionType: 'menu' | 'catering';
  targetCategory?: MenuCategory;
  targetCateringType?: string;
}

export const COONTY_SERVICES: ServiceCardItem[] = [
  {
    id: 'event-catering',
    title: 'Event Catering',
    description: 'Make weddings & celebrations unforgettable with full-service dining.',
    image: IMAGES.aboutTable,
    accentColor: '#613A66',
    actionType: 'catering',
    targetCateringType: 'Full Event Catering',
  },
  {
    id: 'cakes-desserts',
    title: 'Cakes & Desserts',
    description: 'Handcrafted celebration cakes, tarts & artisanal sweet boxes.',
    image: IMAGES.cakesDesserts,
    accentColor: '#487A35',
    actionType: 'menu',
    targetCategory: 'cakes',
  },
  {
    id: 'individual-orders',
    title: 'Individual Orders',
    description: 'Chef-prepared daily meals & gourmet bowls delivered fresh to you.',
    image: IMAGES.individualMeals,
    accentColor: '#D47B2A',
    actionType: 'menu',
    targetCategory: 'individual',
  },
  {
    id: 'corporate-private',
    title: 'Corporate & Parties',
    description: 'Impress colleagues & guests with tailored platters and buffets.',
    image: IMAGES.heroCatering,
    accentColor: '#613A66',
    actionType: 'catering',
    targetCateringType: 'Corporate & Office',
  },
];

export interface DietaryHighlight {
  id: string;
  label: string;
  tag: DietaryTag;
  icon: 'leaf-outline' | 'nutrition-outline' | 'sparkles-outline' | 'create-outline';
}

export const DIETARY_HIGHLIGHTS: DietaryHighlight[] = [
  { id: 'veg', label: 'Vegetarian\nOptions', tag: 'Vegetarian', icon: 'leaf-outline' },
  { id: 'vegan', label: 'Vegan\nChoices', tag: 'Vegan', icon: 'nutrition-outline' },
  { id: 'gf', label: 'Gluten-Free\nDishes', tag: 'Gluten-Free', icon: 'sparkles-outline' },
  { id: 'custom', label: 'Custom\nOrders', tag: 'Custom', icon: 'create-outline' },
];

export const MENU_ITEMS: MenuItem[] = [
  // Individual Food Orders
  {
    id: 'ind-1',
    name: 'Herb-Grilled Chicken Platter',
    category: 'individual',
    price: 16.5,
    unit: 'per meal',
    description:
      'Free-range rosemary & lemon grilled chicken breast served over roasted heirloom carrots, courgette, vine tomatoes, and garlic herb jus.',
    servings: '1 Person',
    prepTime: '25–35 min',
    image: IMAGES.heroCatering,
    dietary: ['Gluten-Free'],
    popular: true,
    customizableHint: 'e.g., Extra herb sauce, no onions, add avocado',
  },
  {
    id: 'ind-2',
    name: 'Seared Salmon & Ancient Grain Bowl',
    category: 'individual',
    price: 19.0,
    unit: 'per bowl',
    description:
      'Honey-mustard glazed Atlantic salmon fillet over warm quinoa, charred broccolini, pickled radish, and citrus tahini drizzle.',
    servings: '1 Person',
    prepTime: '25–35 min',
    image: IMAGES.individualMeals,
    dietary: ['Gluten-Free'],
    popular: true,
    customizableHint: 'e.g., Sauce on the side, swap quinoa for brown rice',
  },
  {
    id: 'ind-3',
    name: 'Mediterranean Harvest Mezze Bowl',
    category: 'individual',
    price: 14.5,
    unit: 'per bowl',
    description:
      'Creamy roasted garlic hummus, crispy herb falafel, cucumber-tomato salad, marinated olives, and warm artisan flatbread.',
    servings: '1 Person',
    prepTime: '20–30 min',
    image: IMAGES.individualMeals,
    dietary: ['Vegetarian', 'Vegan'],
    customizableHint: 'e.g., Gluten-free crackers instead of flatbread',
  },
  {
    id: 'ind-4',
    name: 'Coonty Signature Executive Lunch Box',
    category: 'individual',
    price: 22.0,
    unit: 'per box',
    description:
      'Your choice of hot gourmet main, seasonal garden salad, warm dinner roll, and a mini Coonty pastry bite for dessert.',
    servings: '1 Person',
    prepTime: '30–40 min',
    image: IMAGES.heroCatering,
    dietary: ['Custom'],
    customizableHint: 'Choose main: Herb Chicken, Salmon, or Vegan Falafel',
  },

  // Cakes & Desserts
  {
    id: 'cake-1',
    name: 'Ivory Berry & Wildflower Celebration Cake',
    category: 'cakes',
    price: 68.0,
    unit: '8-inch cake',
    description:
      'Three velvety vanilla bean sponge layers filled with Madagascar vanilla mascarpone and berry compote, finished with fresh figs, berries & edible florals.',
    servings: '12–16 Slices',
    prepTime: '24 hrs notice',
    image: IMAGES.cakesDesserts,
    dietary: ['Vegetarian', 'Custom'],
    popular: true,
    customizableHint: 'Add custom cake inscription (e.g., "Happy Birthday Maya!")',
  },
  {
    id: 'cake-2',
    name: 'Artisan Berry & Pistachio Tartlet Box',
    category: 'cakes',
    price: 34.0,
    unit: 'box of 6',
    description:
      'Crisp almond pâte sucrée shells filled with silky lemon-vanilla pastry cream, topped with glazed raspberries, blueberries, and crushed pistachios.',
    servings: '6 Tartlets',
    prepTime: 'Same day',
    image: IMAGES.cakesDesserts,
    dietary: ['Vegetarian'],
    popular: true,
    customizableHint: 'e.g., Include gift ribbon & message card',
  },
  {
    id: 'cake-3',
    name: 'Belgian Dark Chocolate & Espresso Cake',
    category: 'cakes',
    price: 64.0,
    unit: '8-inch cake',
    description:
      'Rich 70% dark chocolate ganache layered between moist espresso-kissed sponge with toasted hazelnut praline crunch.',
    servings: '12–14 Slices',
    prepTime: '24 hrs notice',
    image: IMAGES.cakesDesserts,
    dietary: ['Vegetarian', 'Custom'],
    customizableHint: 'Available in Gluten-Free or Vegan on request',
  },
  {
    id: 'cake-4',
    name: 'Vegan Lemon Elderflower Loaf & Treats',
    category: 'cakes',
    price: 28.0,
    unit: 'whole loaf',
    description:
      'Fragrant plant-based citrus cake drizzled with organic elderflower glaze and candied lemon zest. Light, zesty, and crowd-pleasing.',
    servings: '8–10 Slices',
    prepTime: 'Same day',
    image: IMAGES.cakesDesserts,
    dietary: ['Vegetarian', 'Vegan', 'Gluten-Free'],
    customizableHint: 'e.g., Pre-slice into 10 pieces',
  },

  // Catering Packages
  {
    id: 'cat-1',
    name: 'Garden Banquet Feast Package',
    category: 'catering',
    price: 420.0,
    unit: 'serves 15',
    description:
      'Complete family-style spread with herb-roasted mains, two seasonal salads, roasted medley vegetables, artisan bread basket, and dessert platter.',
    servings: '15 Guests',
    prepTime: '48 hrs notice',
    image: IMAGES.aboutTable,
    dietary: ['Custom', 'Gluten-Free'],
    popular: true,
    customizableHint: 'Specify dietary mix (e.g., 3 vegan, 2 gluten-free guests)',
  },
  {
    id: 'cat-2',
    name: 'Executive Boardroom Buffet',
    category: 'catering',
    price: 295.0,
    unit: 'serves 12',
    description:
      'Curated corporate lunch featuring individually labeled grain bowls, gourmet wraps, seasonal fruit platter, and chilled herbal infusions.',
    servings: '12 Guests',
    prepTime: '24 hrs notice',
    image: IMAGES.heroCatering,
    dietary: ['Vegetarian', 'Custom'],
    customizableHint: 'Include office floor/reception delivery instructions',
  },
  {
    id: 'cat-3',
    name: 'Celebration Dessert & Cake Table',
    category: 'catering',
    price: 360.0,
    unit: 'serves 25',
    description:
      'Showstopping two-tier bespoke Coonty cake paired with 24 assorted berry tartlets, chocolate truffles, and botanical styling.',
    servings: '25 Guests',
    prepTime: '72 hrs notice',
    image: IMAGES.cakesDesserts,
    dietary: ['Vegetarian', 'Custom'],
    customizableHint: 'Share your event colors, flavor preferences & theme',
  },
];

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  initials: string;
  avatarBg: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    quote:
      'Coonty made our wedding day absolutely perfect! Both the dinner banquet and our tiered berry cake were unforgettable.',
    author: 'Sarah M.',
    role: 'Wedding Catering & Cake',
    initials: 'SM',
    avatarBg: '#DCEAD4',
  },
  {
    id: 't2',
    quote:
      'We hired Coonty for a corporate event and now our whole team orders their individual lunch bowls every week!',
    author: 'James T.',
    role: 'Corporate & Daily Orders',
    initials: 'JT',
    avatarBg: '#F7E8D4',
  },
  {
    id: 't3',
    quote:
      'The best catering and dessert studio in town! Fresh, delicious, and always beautifully presented. Will book again!',
    author: 'Priya S.',
    role: 'Birthday Dessert Table',
    initials: 'PS',
    avatarBg: '#EFE5F1',
  },
];
