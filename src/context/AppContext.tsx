import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { ImageSourcePropType, Platform } from 'react-native';
import { IMAGES, MENU_ITEMS } from '../data/coontyData';
import { apiRequest } from '../services/api';

export type TabKey = 'home' | 'menu' | 'catering' | 'cart' | 'admin';
export type MenuCategory = 'all' | 'individual' | 'cakes' | 'catering';
export type DietaryTag = 'Vegetarian' | 'Vegan' | 'Gluten-Free' | 'Custom';
export type OrderStatus = 'Pending' | 'Preparing' | 'Ready' | 'Completed';
export type InquiryStatus = 'New' | 'Contacted' | 'Confirmed';
export type SendChannel = 'whatsapp' | 'email';
export type ImagePresetKey = 'heroCatering' | 'aboutTable' | 'cakesDesserts' | 'individualMeals';

export interface SpecialOffer {
  id: string;
  title: string;
  badgeText: string;
  description: string;
  originalPrice?: number;
  promoPrice: number;
  image: ImageSourcePropType;
  imagePreset?: ImagePresetKey;
  mediaUrl?: string;
  mediaType: 'image' | 'video';
  active: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'all'>;
  price: number;
  unit: string;
  description: string;
  servings: string;
  prepTime: string;
  image: ImageSourcePropType;
  imagePreset?: ImagePresetKey;
  imageUrl?: string;
  videoUrl?: string;
  dietary: DietaryTag[];
  popular?: boolean;
  available?: boolean;
  customizableHint?: string;
}

export interface TrustPillarItem {
  id: string;
  label: string;
  icon: string;
}

export interface AboutHighlightItem {
  id: string;
  title: string;
  icon: string;
  tone: 'sage' | 'warm';
}

export interface ServiceCardConfig {
  id: string;
  title: string;
  description: string;
  imagePreset?: ImagePresetKey;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  accentColor: string;
  actionType: 'menu' | 'catering';
  targetCategory?: MenuCategory;
  targetCateringType?: string;
}

export interface CateringPackageOption {
  id: string;
  label: string;
  rateMin: number;
  rateMax: number;
}

export interface MenuDietaryItem {
  id: string;
  label: string;
  icon: string;
}

export interface MenuCollageItem {
  id: string;
  caption: string;
  targetCategory: MenuCategory;
  imagePreset?: ImagePresetKey;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
}

export interface SiteContent {
  brandName: string;
  brandTagline: string;
  heroEyebrow: string;
  heroTitlePrefix: string;
  heroTitleHighlight: string;
  heroTitleSuffix: string;
  heroSubtitle: string;
  heroPrimaryBtnText: string;
  heroSecondaryBtnText: string;
  heroBadgeText: string;
  heroMediaUrl?: string;
  heroMediaType: 'image' | 'video';
  trustPillars: TrustPillarItem[];
  aboutEyebrow: string;
  aboutTitleMain: string;
  aboutTitleHighlight: string;
  aboutCaptionText: string;
  aboutMediaUrl?: string;
  aboutMediaType: 'image' | 'video';
  aboutStory: string;
  aboutHighlights: AboutHighlightItem[];
  servicesEyebrow: string;
  servicesTitle: string;
  servicesSubtitle: string;
  serviceCards: ServiceCardConfig[];
  cateringPackages: CateringPackageOption[];
  cateringGuestPresets: number[];
  cateringEstimateNote: string;
  cateringPerksTitle: string;
  cateringPerks: string[];
  menuEyebrow: string;
  menuTitleMain: string;
  menuTitleHighlight: string;
  menuSubtitle: string;
  menuBtnText: string;
  menuCollageBadge: string;
  menuDietaryItems: MenuDietaryItem[];
  menuCollageItems: MenuCollageItem[];
  contactEmail: string;
  whatsappNumber: string;
  kitchenHours: string;
  deliveryFee: number;
  currencySymbol: string;
}

export interface CartItem {
  id: string;
  menuItem: MenuItem;
  quantity: number;
  notes?: string;
}

export interface CateringInquiry {
  id: string;
  serviceType: string;
  guestCount: number;
  eventDate: string;
  customerName: string;
  contact: string;
  customerEmail?: string;
  dietaryNeeds: DietaryTag[];
  notes: string;
  estimatedRange: string;
  sendChannel: SendChannel;
  status: InquiryStatus;
  createdAt: string;
}

export interface PlacedOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  items: CartItem[];
  fulfillment: 'delivery' | 'pickup';
  address: string;
  total: number;
  sendChannel: SendChannel;
  status: OrderStatus;
  createdAt: string;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: 'Coonty',
  brandTagline: 'Catering · Cakes · Fresh Meals',
  heroEyebrow: 'COONTY CULINARY STUDIO',
  heroTitlePrefix: 'Crafted Catering,',
  heroTitleHighlight: 'Artisanal Cakes',
  heroTitleSuffix: '& Daily Meals',
  heroSubtitle:
    'From grand event banquets and bespoke celebration cakes to fresh chef-made meals delivered straight to your door.',
  heroPrimaryBtnText: 'Order Food',
  heroSecondaryBtnText: 'Book Catering',
  heroBadgeText: 'Freshly Made Daily',
  heroMediaUrl: undefined,
  heroMediaType: 'image',
  trustPillars: [
    { id: 'fresh', label: 'Fresh Ingredients', icon: 'leaf-outline' },
    { id: 'chefs', label: 'Expert Chefs', icon: 'restaurant-outline' },
    { id: 'custom', label: 'Customizable Menus', icon: 'heart-outline' },
    { id: 'service', label: '5-Star Service', icon: 'star-outline' },
  ],
  aboutEyebrow: 'ABOUT COONTY',
  aboutTitleMain: 'We Cater\nMore Than Food,',
  aboutTitleHighlight: 'We Cater Happiness',
  aboutCaptionText: 'More than\njust food...',
  aboutMediaUrl: undefined,
  aboutMediaType: 'image',
  aboutStory:
    'Coonty is a modern culinary house dedicated to creating memorable dining experiences for every occasion. Whether we are catering a 200-guest celebration, baking a showstopping bespoke cake, or preparing a wholesome individual meal, we pair fresh local ingredients with heartfelt hospitality.',
  aboutHighlights: [
    { id: 'local', title: 'Fresh & Local Ingredients', icon: 'leaf-outline', tone: 'sage' },
    { id: 'team', title: 'Creative Culinary Team', icon: 'ribbon-outline', tone: 'warm' },
    { id: 'packages', title: 'Flexible Packages for Every Budget', icon: 'layers-outline', tone: 'warm' },
    { id: 'delivery', title: 'On-Time Delivery', icon: 'time-outline', tone: 'warm' },
  ],
  servicesEyebrow: 'OUR SERVICES',
  servicesTitle: 'Catering for Every Occasion',
  servicesSubtitle:
    'No matter the size or craving, Coonty has you covered — from full event catering and handcrafted cakes to everyday individual orders.',
  serviceCards: [
    {
      id: 'event-catering',
      title: 'Event Catering',
      description: 'Make weddings & celebrations unforgettable with full-service dining.',
      imagePreset: 'aboutTable',
      mediaType: 'image',
      accentColor: '#613A66',
      actionType: 'catering',
      targetCateringType: 'Full Event Catering',
    },
    {
      id: 'cakes-desserts',
      title: 'Cakes & Desserts',
      description: 'Handcrafted celebration cakes, tarts & artisanal sweet boxes.',
      imagePreset: 'cakesDesserts',
      mediaType: 'image',
      accentColor: '#487A35',
      actionType: 'menu',
      targetCategory: 'cakes',
    },
    {
      id: 'individual-orders',
      title: 'Individual Orders',
      description: 'Chef-prepared daily meals & gourmet bowls delivered fresh to you.',
      imagePreset: 'individualMeals',
      mediaType: 'image',
      accentColor: '#D47B2A',
      actionType: 'menu',
      targetCategory: 'individual',
    },
    {
      id: 'corporate-private',
      title: 'Corporate & Parties',
      description: 'Impress colleagues & guests with tailored platters and buffets.',
      imagePreset: 'heroCatering',
      mediaType: 'image',
      accentColor: '#613A66',
      actionType: 'catering',
      targetCateringType: 'Corporate & Office',
    },
  ],
  cateringPackages: [
    { id: 'full-event', label: 'Full Event Catering', rateMin: 28, rateMax: 42 },
    { id: 'cakes-bar', label: 'Custom Cakes & Dessert Bar', rateMin: 10, rateMax: 18 },
    { id: 'corporate', label: 'Corporate & Office', rateMin: 22, rateMax: 34 },
    { id: 'private', label: 'Private Party', rateMin: 24, rateMax: 38 },
  ],
  cateringGuestPresets: [15, 30, 50, 100, 150],
  cateringEstimateNote:
    'Final quote includes personalized tasting options and exact menu selections.',
  cateringPerksTitle: 'Why Cater with Coonty',
  cateringPerks: [
    'Dedicated event tasting & custom menu curation',
    'Matching bespoke cakes, dessert bars & savory spreads',
    'Chilled delivery, setup, and on-time hospitality team',
    'Flexible packages for intimate dinners to 300+ guests',
  ],
  menuEyebrow: 'OUR MENU',
  menuTitleMain: 'A Flavor for',
  menuTitleHighlight: 'Every Palate',
  menuSubtitle:
    'From savory individual platters and catering buffets to bespoke cakes and patisserie desserts, our kitchen crafts every dish with care and dietary flexibility.',
  menuBtnText: 'View Full Menu',
  menuCollageBadge: 'Fresh · Tasty · Delicious',
  menuDietaryItems: [
    { id: 'veg', label: 'Vegetarian Options', icon: 'leaf-outline' },
    { id: 'vegan', label: 'Vegan Choices', icon: 'nutrition-outline' },
    { id: 'gf', label: 'Gluten-Free Dishes', icon: 'sparkles-outline' },
    { id: 'custom', label: 'Custom Orders', icon: 'create-outline' },
  ],
  menuCollageItems: [
    {
      id: 'col-1',
      caption: 'Individual Meals',
      targetCategory: 'individual',
      imagePreset: 'individualMeals',
      mediaType: 'image',
    },
    {
      id: 'col-2',
      caption: 'Cakes & Sweets',
      targetCategory: 'cakes',
      imagePreset: 'cakesDesserts',
      mediaType: 'image',
    },
    {
      id: 'col-3',
      caption: 'Catering Spreads',
      targetCategory: 'catering',
      imagePreset: 'heroCatering',
      mediaType: 'image',
    },
  ],
  contactEmail: 'hello@coonty.com',
  whatsappNumber: '264810000000',
  kitchenHours: 'Mon–Sun · 8:00 AM – 9:00 PM',
  deliveryFee: 4.5,
  currencySymbol: '$',
};

export const DEFAULT_SPECIALS: SpecialOffer[] = [
  {
    id: 'spc-1',
    title: 'Weekend Family Feast Box',
    badgeText: '15% OFF · WEEKEND SPECIAL',
    description:
      'Herb-grilled chicken platter for 4, roasted heirloom vegetables, fresh garden salad & 4 berry tartlets.',
    originalPrice: 72,
    promoPrice: 61,
    image: IMAGES.heroCatering,
    imagePreset: 'heroCatering',
    mediaType: 'image',
    active: true,
  },
  {
    id: 'spc-2',
    title: 'Celebration Cake + 6 Tartlets Bundle',
    badgeText: 'SAVE $12 · SWEET DEAL',
    description:
      'Our signature Ivory Berry & Wildflower 8-inch cake paired with a box of 6 artisan pistachio berry tartlets.',
    originalPrice: 102,
    promoPrice: 90,
    image: IMAGES.cakesDesserts,
    imagePreset: 'cakesDesserts',
    mediaType: 'image',
    active: true,
  },
];

const STORAGE_KEY = 'coonty_admin_state_v2';

const resolveMenuImage = (item: MenuItem): MenuItem => {
  if (item.imageUrl && item.imageUrl.trim()) {
    return { ...item, image: { uri: item.imageUrl.trim() } };
  }
  if (item.imagePreset && IMAGES[item.imagePreset]) {
    return { ...item, image: IMAGES[item.imagePreset] };
  }
  const fallback = MENU_ITEMS.find((m) => m.id === item.id);
  if (fallback) {
    return { ...item, image: fallback.image };
  }
  return { ...item, image: IMAGES.heroCatering };
};

const resolveSpecialMedia = (spc: SpecialOffer): SpecialOffer => {
  if (spc.mediaUrl && spc.mediaUrl.trim() && spc.mediaType === 'image') {
    return { ...spc, image: { uri: spc.mediaUrl.trim() } };
  }
  if (spc.imagePreset && IMAGES[spc.imagePreset]) {
    return { ...spc, image: IMAGES[spc.imagePreset] };
  }
  return { ...spc, image: IMAGES.heroCatering };
};

const readWebStorage = () => {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

interface AppContextValue {
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;
  selectedMenuCategory: MenuCategory;
  setSelectedMenuCategory: (cat: MenuCategory) => void;
  selectedCateringType: string;
  setSelectedCateringType: (type: string) => void;
  navigateToMenu: (category?: MenuCategory) => void;
  navigateToCatering: (serviceType?: string) => void;

  // Dynamic Catalog, Specials & Site Content (Admin-editable)
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id' | 'image'>, adminToken?: string) => void;
  updateMenuItem: (id: string, updates: Partial<Omit<MenuItem, 'id' | 'image'>>, adminToken?: string) => void;
  deleteMenuItem: (id: string, adminToken?: string) => void;

  specials: SpecialOffer[];
  addSpecial: (item: Omit<SpecialOffer, 'id' | 'image'>, adminToken?: string) => void;
  updateSpecial: (id: string, updates: Partial<Omit<SpecialOffer, 'id' | 'image'>>, adminToken?: string) => void;
  deleteSpecial: (id: string, adminToken?: string) => void;

  siteContent: SiteContent;
  updateSiteContent: (updates: Partial<SiteContent>, adminToken?: string) => void;
  resetSiteDefaults: () => void;

  // Cart & Orders
  cart: CartItem[];
  addToCart: (item: MenuItem, quantity?: number, notes?: string) => void;
  updateCartQuantity: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;

  // Inquiries & Orders Management
  inquiries: CateringInquiry[];
  submitInquiry: (inquiry: Omit<CateringInquiry, 'id' | 'createdAt' | 'status'>) => CateringInquiry;
  updateInquiryStatus: (id: string, status: InquiryStatus, adminToken?: string) => void;
  orders: PlacedOrder[];
  placeOrder: (params: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    fulfillment: 'delivery' | 'pickup';
    address: string;
    deliveryFee: number;
    total: number;
    sendChannel: SendChannel;
  }) => PlacedOrder;
  updateOrderStatus: (id: string, status: OrderStatus, adminToken?: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const saved = useMemo(() => readWebStorage(), []);

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [selectedMenuCategory, setSelectedMenuCategory] = useState<MenuCategory>('all');
  const [selectedCateringType, setSelectedCateringType] = useState<string>('Full Event Catering');

  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    if (saved?.menuItems && Array.isArray(saved.menuItems)) {
      return saved.menuItems.map((m: MenuItem) => resolveMenuImage(m));
    }
    return MENU_ITEMS.map((m) => ({ ...m, available: true }));
  });

  const [specials, setSpecials] = useState<SpecialOffer[]>(() => {
    if (saved?.specials && Array.isArray(saved.specials)) {
      return saved.specials.map((s: SpecialOffer) => resolveSpecialMedia(s));
    }
    return DEFAULT_SPECIALS;
  });

  const [siteContent, setSiteContent] = useState<SiteContent>(() => ({
    ...DEFAULT_SITE_CONTENT,
    ...(saved?.siteContent || {}),
  }));

  const [cart, setCart] = useState<CartItem[]>([]);
  const [inquiries, setInquiries] = useState<CateringInquiry[]>(() => saved?.inquiries || []);
  const [orders, setOrders] = useState<PlacedOrder[]>(() => saved?.orders || []);

  // Optional cloud hydration when EXPO_PUBLIC_API_URL is configured
  useEffect(() => {
    apiRequest<any>('/api/bootstrap').then((data) => {
      if (!data) return;
      if (data.siteSettings) {
        const s = data.siteSettings;
        setSiteContent((prev) => ({
          ...prev,
          brandName: s.brand_name ?? prev.brandName,
          brandTagline: s.brand_tagline ?? prev.brandTagline,
          heroEyebrow: s.hero_eyebrow ?? prev.heroEyebrow,
          heroTitlePrefix: s.hero_title_prefix ?? prev.heroTitlePrefix,
          heroTitleHighlight: s.hero_title_highlight ?? prev.heroTitleHighlight,
          heroTitleSuffix: s.hero_title_suffix ?? prev.heroTitleSuffix,
          heroSubtitle: s.hero_subtitle ?? prev.heroSubtitle,
          heroPrimaryBtnText: s.hero_primary_btn_text ?? prev.heroPrimaryBtnText,
          heroSecondaryBtnText: s.hero_secondary_btn_text ?? prev.heroSecondaryBtnText,
          heroBadgeText: s.hero_badge_text ?? prev.heroBadgeText,
          heroMediaUrl: s.hero_media_url ?? prev.heroMediaUrl,
          heroMediaType: s.hero_media_type === 'video' ? 'video' : 'image',
          trustPillars: Array.isArray(s.trust_pillars) ? s.trust_pillars : prev.trustPillars,
          aboutEyebrow: s.about_eyebrow ?? prev.aboutEyebrow,
          aboutTitleMain: s.about_title_main ?? prev.aboutTitleMain,
          aboutTitleHighlight: s.about_title_highlight ?? prev.aboutTitleHighlight,
          aboutCaptionText: s.about_caption_text ?? prev.aboutCaptionText,
          aboutMediaUrl: s.about_media_url ?? prev.aboutMediaUrl,
          aboutMediaType: s.about_media_type === 'video' ? 'video' : 'image',
          aboutStory: s.about_story ?? prev.aboutStory,
          aboutHighlights: Array.isArray(s.about_highlights)
            ? s.about_highlights
            : prev.aboutHighlights,
          servicesEyebrow: s.services_eyebrow ?? prev.servicesEyebrow,
          servicesTitle: s.services_title ?? prev.servicesTitle,
          servicesSubtitle: s.services_subtitle ?? prev.servicesSubtitle,
          serviceCards: Array.isArray(s.service_cards)
            ? s.service_cards
            : prev.serviceCards,
          cateringPackages: Array.isArray(s.catering_packages)
            ? s.catering_packages
            : prev.cateringPackages,
          cateringGuestPresets: Array.isArray(s.catering_guest_presets)
            ? s.catering_guest_presets
            : prev.cateringGuestPresets,
          cateringEstimateNote: s.catering_estimate_note ?? prev.cateringEstimateNote,
          cateringPerksTitle: s.catering_perks_title ?? prev.cateringPerksTitle,
          cateringPerks: Array.isArray(s.catering_perks)
            ? s.catering_perks
            : prev.cateringPerks,
          menuEyebrow: s.menu_eyebrow ?? prev.menuEyebrow,
          menuTitleMain: s.menu_title_main ?? prev.menuTitleMain,
          menuTitleHighlight: s.menu_title_highlight ?? prev.menuTitleHighlight,
          menuSubtitle: s.menu_subtitle ?? prev.menuSubtitle,
          menuBtnText: s.menu_btn_text ?? prev.menuBtnText,
          menuCollageBadge: s.menu_collage_badge ?? prev.menuCollageBadge,
          menuDietaryItems: Array.isArray(s.menu_dietary_items)
            ? s.menu_dietary_items
            : prev.menuDietaryItems,
          menuCollageItems: Array.isArray(s.menu_collage_items)
            ? s.menu_collage_items
            : prev.menuCollageItems,
          contactEmail: s.contact_email ?? prev.contactEmail,
          whatsappNumber: s.whatsapp_number ?? prev.whatsappNumber,
          kitchenHours: s.kitchen_hours ?? prev.kitchenHours,
          deliveryFee: s.delivery_fee != null ? Number(s.delivery_fee) : prev.deliveryFee,
          currencySymbol: s.currency_symbol ?? prev.currencySymbol,
        }));
      }
      if (Array.isArray(data.specials) && data.specials.length > 0) {
        setSpecials(
          data.specials.map((s: any) =>
            resolveSpecialMedia({
              id: s.id,
              title: s.title,
              badgeText: s.badge_text,
              description: s.description,
              originalPrice: s.original_price != null ? Number(s.original_price) : undefined,
              promoPrice: Number(s.promo_price),
              mediaUrl: s.media_url || undefined,
              mediaType: s.media_type === 'video' ? 'video' : 'image',
              active: s.active !== false,
              image: IMAGES.heroCatering,
            })
          )
        );
      }
    });
  }, []);

  // Persist admin edits, specials, orders & inquiries on web
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    try {
      const serializableMenu = menuItems.map(({ image, ...rest }) => rest);
      const serializableSpecials = specials.map(({ image, ...rest }) => rest);
      const serializableOrders = orders.map((o) => ({
        ...o,
        items: o.items.map((ci) => ({
          ...ci,
          menuItem: { ...ci.menuItem, image: undefined },
        })),
      }));
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          menuItems: serializableMenu,
          specials: serializableSpecials,
          siteContent,
          inquiries,
          orders: serializableOrders,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [menuItems, specials, siteContent, inquiries, orders]);

  const navigateToMenu = (category: MenuCategory = 'all') => {
    setSelectedMenuCategory(category);
    setActiveTab('menu');
  };

  const navigateToCatering = (serviceType?: string) => {
    if (serviceType) {
      setSelectedCateringType(serviceType);
    }
    setActiveTab('catering');
  };

  const addMenuItem = (item: Omit<MenuItem, 'id' | 'image'>, adminToken = '1234') => {
    const newItem = resolveMenuImage({
      ...item,
      id: `item-${Date.now()}`,
      available: item.available ?? true,
      image: IMAGES.heroCatering,
    });
    setMenuItems((prev) => [newItem, ...prev]);
    apiRequest('/api/admin/menu', { method: 'POST', body: item, adminToken });
  };

  const updateMenuItem = (
    id: string,
    updates: Partial<Omit<MenuItem, 'id' | 'image'>>,
    adminToken = '1234'
  ) => {
    setMenuItems((prev) =>
      prev.map((item) =>
        item.id === id ? resolveMenuImage({ ...item, ...updates }) : item
      )
    );
    apiRequest(`/api/admin/menu/${id}`, { method: 'PATCH', body: updates, adminToken });
  };

  const deleteMenuItem = (id: string, adminToken = '1234') => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
    setCart((prev) => prev.filter((c) => c.menuItem.id !== id));
    apiRequest(`/api/admin/menu/${id}`, { method: 'DELETE', adminToken });
  };

  const addSpecial = (item: Omit<SpecialOffer, 'id' | 'image'>, adminToken = '1234') => {
    const newSpc = resolveSpecialMedia({
      ...item,
      id: `spc-${Date.now()}`,
      image: IMAGES.heroCatering,
    });
    setSpecials((prev) => [newSpc, ...prev]);
    apiRequest('/api/admin/specials', { method: 'POST', body: item, adminToken });
  };

  const updateSpecial = (
    id: string,
    updates: Partial<Omit<SpecialOffer, 'id' | 'image'>>,
    adminToken = '1234'
  ) => {
    setSpecials((prev) =>
      prev.map((spc) =>
        spc.id === id ? resolveSpecialMedia({ ...spc, ...updates }) : spc
      )
    );
    apiRequest(`/api/admin/specials/${id}`, { method: 'PATCH', body: updates, adminToken });
  };

  const deleteSpecial = (id: string, adminToken = '1234') => {
    setSpecials((prev) => prev.filter((s) => s.id !== id));
    apiRequest(`/api/admin/specials/${id}`, { method: 'DELETE', adminToken });
  };

  const updateSiteContent = (updates: Partial<SiteContent>, adminToken = '1234') => {
    setSiteContent((prev) => ({ ...prev, ...updates }));
    apiRequest('/api/admin/settings', { method: 'PUT', body: updates, adminToken });
  };

  const resetSiteDefaults = () => {
    setSiteContent(DEFAULT_SITE_CONTENT);
    setMenuItems(MENU_ITEMS.map((m) => ({ ...m, available: true })));
    setSpecials(DEFAULT_SPECIALS);
  };

  const addToCart = (menuItem: MenuItem, quantity = 1, notes = '') => {
    const trimmedNotes = notes.trim();
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (c) => c.menuItem.id === menuItem.id && (c.notes || '') === trimmedNotes
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + quantity,
        };
        return updated;
      }
      return [
        ...prev,
        {
          id: `${menuItem.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          menuItem,
          quantity,
          notes: trimmedNotes || undefined,
        },
      ];
    });
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === cartItemId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const clearCart = () => setCart([]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0),
    [cart]
  );

  const submitInquiry = (
    data: Omit<CateringInquiry, 'id' | 'createdAt' | 'status'>
  ): CateringInquiry => {
    const newInquiry: CateringInquiry = {
      ...data,
      id: `CNT-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'New',
      createdAt: new Date().toLocaleDateString(),
    };
    setInquiries((prev) => [newInquiry, ...prev]);
    apiRequest('/api/inquiries', { method: 'POST', body: data });
    return newInquiry;
  };

  const updateInquiryStatus = (id: string, status: InquiryStatus, adminToken = '1234') => {
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === id ? { ...inq, status } : inq))
    );
    apiRequest(`/api/admin/inquiries/${id}`, { method: 'PATCH', body: { status }, adminToken });
  };

  const placeOrder = (params: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    fulfillment: 'delivery' | 'pickup';
    address: string;
    deliveryFee: number;
    total: number;
    sendChannel: SendChannel;
  }): PlacedOrder => {
    const newOrder: PlacedOrder = {
      id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      customerName: params.customerName,
      customerPhone: params.customerPhone,
      customerEmail: params.customerEmail,
      items: [...cart],
      fulfillment: params.fulfillment,
      address: params.address,
      total: params.total,
      sendChannel: params.sendChannel,
      status: 'Pending',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setOrders((prev) => [newOrder, ...prev]);
    apiRequest('/api/orders', {
      method: 'POST',
      body: {
        ...params,
        subtotal: cartSubtotal,
        items: cart.map((c) => ({
          id: c.menuItem.id,
          name: c.menuItem.name,
          quantity: c.quantity,
          price: c.menuItem.price,
          notes: c.notes,
        })),
      },
    });
    setCart([]);
    return newOrder;
  };

  const updateOrderStatus = (id: string, status: OrderStatus, adminToken = '1234') => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === id ? { ...ord, status } : ord))
    );
    apiRequest(`/api/admin/orders/${id}`, { method: 'PATCH', body: { status }, adminToken });
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        selectedMenuCategory,
        setSelectedMenuCategory,
        selectedCateringType,
        setSelectedCateringType,
        navigateToMenu,
        navigateToCatering,
        menuItems,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        specials,
        addSpecial,
        updateSpecial,
        deleteSpecial,
        siteContent,
        updateSiteContent,
        resetSiteDefaults,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartSubtotal,
        inquiries,
        submitInquiry,
        updateInquiryStatus,
        orders,
        placeOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
};
