import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Pressable,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Shadows } from '../theme';
import { DIETARY_HIGHLIGHTS, IMAGES } from '../data/coontyData';
import {
  AboutHighlightItem,
  CateringPackageOption,
  DietaryTag,
  ImagePresetKey,
  InquiryStatus,
  MenuCategory,
  MenuCollageItem,
  MenuDietaryItem,
  MenuItem,
  OrderStatus,
  ServiceCardConfig,
  SpecialOffer,
  TrustPillarItem,
  useApp,
} from '../context/AppContext';
import { MediaView } from '../components/MediaView';
import { uploadMediaFile, isCloudBackendConfigured } from '../services/api';
import {
  formatMailtoUrl,
  formatWhatsAppUrl,
  openExternalUrl,
} from '../services/messaging';

type AdminSection = 'overview' | 'specials' | 'menu' | 'orders' | 'settings';

const IMAGE_PRESETS: { key: ImagePresetKey; label: string }[] = [
  { key: 'heroCatering', label: 'Grilled Platter' },
  { key: 'individualMeals', label: 'Meal Bowls' },
  { key: 'cakesDesserts', label: 'Cake & Tarts' },
  { key: 'aboutTable', label: 'Event Banquet' },
];

const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Preparing', 'Ready', 'Completed'];
const INQUIRY_STATUSES: InquiryStatus[] = ['New', 'Contacted', 'Confirmed'];
const SERVICE_ACCENT_COLORS = [
  { label: 'Plum', hex: '#613A66' },
  { label: 'Green', hex: '#487A35' },
  { label: 'Terracotta', hex: '#D47B2A' },
];
const PILLAR_ICONS: (keyof typeof Ionicons.glyphMap)[] = [
  'leaf-outline',
  'restaurant-outline',
  'heart-outline',
  'star-outline',
  'time-outline',
  'ribbon-outline',
  'layers-outline',
  'sparkles-outline',
  'bicycle-outline',
  'shield-checkmark-outline',
];

export const AdminScreen: React.FC = () => {
  const {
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
    orders,
    updateOrderStatus,
    inquiries,
    updateInquiryStatus,
    setActiveTab,
  } = useApp();

  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;
  const cur = siteContent.currencySymbol;

  // Simple PIN Gate (default: 1234 — replaced by Neon Auth in cloud mode)
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Admin navigation tab
  const [section, setSection] = useState<AdminSection>('overview');
  const [uploadingMedia, setUploadingMedia] = useState(false);

  // Menu Add/Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<Exclude<MenuCategory, 'all'>>('individual');
  const [formPrice, setFormPrice] = useState('');
  const [formUnit, setFormUnit] = useState('per meal');
  const [formServings, setFormServings] = useState('1 Person');
  const [formPrepTime, setFormPrepTime] = useState('30 min');
  const [formDesc, setFormDesc] = useState('');
  const [formImagePreset, setFormImagePreset] = useState<ImagePresetKey>('individualMeals');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formVideoUrl, setFormVideoUrl] = useState('');
  const [formDietary, setFormDietary] = useState<DietaryTag[]>([]);
  const [formPopular, setFormPopular] = useState(false);
  const [formError, setFormError] = useState('');

  // Specials Add/Edit Modal state
  const [specialModalOpen, setSpecialModalOpen] = useState(false);
  const [editingSpecialId, setEditingSpecialId] = useState<string | null>(null);
  const [spcTitle, setSpcTitle] = useState('');
  const [spcBadge, setSpcBadge] = useState('WEEKEND SPECIAL');
  const [spcDesc, setSpcDesc] = useState('');
  const [spcOrigPrice, setSpcOrigPrice] = useState('');
  const [spcPromoPrice, setSpcPromoPrice] = useState('');
  const [spcPreset, setSpcPreset] = useState<ImagePresetKey>('heroCatering');
  const [spcMediaUrl, setSpcMediaUrl] = useState('');
  const [spcMediaType, setSpcMediaType] = useState<'image' | 'video'>('image');
  const [spcError, setSpcError] = useState('');

  // Site Settings local form state
  const [heroEyebrow, setHeroEyebrow] = useState(siteContent.heroEyebrow);
  const [heroPrefix, setHeroPrefix] = useState(siteContent.heroTitlePrefix);
  const [heroHighlight, setHeroHighlight] = useState(siteContent.heroTitleHighlight);
  const [heroSuffix, setHeroSuffix] = useState(siteContent.heroTitleSuffix);
  const [heroSub, setHeroSub] = useState(siteContent.heroSubtitle);
  const [heroPrimaryBtn, setHeroPrimaryBtn] = useState(siteContent.heroPrimaryBtnText);
  const [heroSecondaryBtn, setHeroSecondaryBtn] = useState(siteContent.heroSecondaryBtnText);
  const [heroBadge, setHeroBadge] = useState(siteContent.heroBadgeText);
  const [heroMediaUrl, setHeroMediaUrl] = useState(siteContent.heroMediaUrl || '');
  const [heroMediaType, setHeroMediaType] = useState<'image' | 'video'>(
    siteContent.heroMediaType || 'image'
  );
  const [trustPillars, setTrustPillars] = useState<TrustPillarItem[]>(
    siteContent.trustPillars
  );
  const [aboutEyebrow, setAboutEyebrow] = useState(siteContent.aboutEyebrow);
  const [aboutTitleMain, setAboutTitleMain] = useState(siteContent.aboutTitleMain);
  const [aboutTitleHighlight, setAboutTitleHighlight] = useState(
    siteContent.aboutTitleHighlight
  );
  const [aboutCaptionText, setAboutCaptionText] = useState(siteContent.aboutCaptionText);
  const [aboutMediaUrl, setAboutMediaUrl] = useState(siteContent.aboutMediaUrl || '');
  const [aboutMediaType, setAboutMediaType] = useState<'image' | 'video'>(
    siteContent.aboutMediaType || 'image'
  );
  const [aboutStory, setAboutStory] = useState(siteContent.aboutStory);
  const [aboutHighlights, setAboutHighlights] = useState<AboutHighlightItem[]>(
    siteContent.aboutHighlights
  );
  const [servicesEyebrow, setServicesEyebrow] = useState(siteContent.servicesEyebrow);
  const [servicesTitle, setServicesTitle] = useState(siteContent.servicesTitle);
  const [servicesSubtitle, setServicesSubtitle] = useState(siteContent.servicesSubtitle);
  const [serviceCards, setServiceCards] = useState<ServiceCardConfig[]>(
    siteContent.serviceCards
  );
  const [cateringPackages, setCateringPackages] = useState<CateringPackageOption[]>(
    siteContent.cateringPackages
  );
  const [guestPresetsStr, setGuestPresetsStr] = useState(
    siteContent.cateringGuestPresets.join(', ')
  );
  const [cateringEstimateNote, setCateringEstimateNote] = useState(
    siteContent.cateringEstimateNote
  );
  const [cateringPerksTitle, setCateringPerksTitle] = useState(
    siteContent.cateringPerksTitle
  );
  const [cateringPerks, setCateringPerks] = useState<string[]>(
    siteContent.cateringPerks
  );
  const [menuEyebrow, setMenuEyebrow] = useState(siteContent.menuEyebrow);
  const [menuTitleMain, setMenuTitleMain] = useState(siteContent.menuTitleMain);
  const [menuTitleHighlight, setMenuTitleHighlight] = useState(
    siteContent.menuTitleHighlight
  );
  const [menuSubtitle, setMenuSubtitle] = useState(siteContent.menuSubtitle);
  const [menuBtnText, setMenuBtnText] = useState(siteContent.menuBtnText);
  const [menuCollageBadge, setMenuCollageBadge] = useState(
    siteContent.menuCollageBadge
  );
  const [menuDietaryItems, setMenuDietaryItems] = useState<MenuDietaryItem[]>(
    siteContent.menuDietaryItems
  );
  const [menuCollageItems, setMenuCollageItems] = useState<MenuCollageItem[]>(
    siteContent.menuCollageItems
  );
  const [contactEmail, setContactEmail] = useState(siteContent.contactEmail);
  const [whatsappNumber, setWhatsappNumber] = useState(siteContent.whatsappNumber);
  const [kitchenHours, setKitchenHours] = useState(siteContent.kitchenHours);
  const [deliveryFeeStr, setDeliveryFeeStr] = useState(String(siteContent.deliveryFee));
  const [currencySymbol, setCurrencySymbol] = useState(siteContent.currencySymbol);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleUnlock = () => {
    if (pinInput.trim() === '1234') {
      setIsUnlocked(true);
      setPinError('');
    } else {
      setPinError('Incorrect PIN. Use demo PIN 1234 to enter.');
    }
  };

  // Web Photo / Video File Picker (uploads to Neon Object Storage when configured, or local preview)
  const triggerWebFilePicker = (
    onUploaded: (url: string, mediaType: 'image' | 'video') => void
  ) => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*,video/mp4,video/webm,video/quicktime';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      setUploadingMedia(true);
      try {
        const res = await uploadMediaFile(file, pinInput || '1234');
        onUploaded(res.url, res.mediaType);
      } finally {
        setUploadingMedia(false);
      }
    };
    input.click();
  };

  // Menu modal handlers
  const openAddModal = () => {
    setEditingId(null);
    setFormName('');
    setFormCategory('individual');
    setFormPrice('');
    setFormUnit('per meal');
    setFormServings('1 Person');
    setFormPrepTime('25–35 min');
    setFormDesc('');
    setFormImagePreset('individualMeals');
    setFormImageUrl('');
    setFormVideoUrl('');
    setFormDietary([]);
    setFormPopular(false);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingId(item.id);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormPrice(String(item.price));
    setFormUnit(item.unit);
    setFormServings(item.servings);
    setFormPrepTime(item.prepTime);
    setFormDesc(item.description);
    setFormImagePreset(item.imagePreset || 'heroCatering');
    setFormImageUrl(item.imageUrl || '');
    setFormVideoUrl(item.videoUrl || '');
    setFormDietary(item.dietary);
    setFormPopular(!!item.popular);
    setFormError('');
    setModalOpen(true);
  };

  const toggleFormDietary = (tag: DietaryTag) => {
    setFormDietary((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const saveMenuItem = () => {
    const parsedPrice = parseFloat(formPrice);
    if (!formName.trim() || isNaN(parsedPrice) || parsedPrice <= 0) {
      setFormError('Please enter a valid dish name and price.');
      return;
    }
    const payload = {
      name: formName.trim(),
      category: formCategory,
      price: parsedPrice,
      unit: formUnit.trim() || 'per item',
      servings: formServings.trim() || '1 Person',
      prepTime: formPrepTime.trim() || '30 min',
      description: formDesc.trim() || 'Freshly crafted in the Coonty kitchen.',
      imagePreset: formImagePreset,
      imageUrl: formImageUrl.trim() || undefined,
      videoUrl: formVideoUrl.trim() || undefined,
      dietary: formDietary,
      popular: formPopular,
      available: true,
    };

    if (editingId) {
      updateMenuItem(editingId, payload);
    } else {
      addMenuItem(payload);
    }
    setModalOpen(false);
  };

  // Specials modal handlers
  const openAddSpecial = () => {
    setEditingSpecialId(null);
    setSpcTitle('');
    setSpcBadge('WEEKEND SPECIAL');
    setSpcDesc('');
    setSpcOrigPrice('');
    setSpcPromoPrice('');
    setSpcPreset('heroCatering');
    setSpcMediaUrl('');
    setSpcMediaType('image');
    setSpcError('');
    setSpecialModalOpen(true);
  };

  const openEditSpecial = (spc: SpecialOffer) => {
    setEditingSpecialId(spc.id);
    setSpcTitle(spc.title);
    setSpcBadge(spc.badgeText);
    setSpcDesc(spc.description);
    setSpcOrigPrice(spc.originalPrice ? String(spc.originalPrice) : '');
    setSpcPromoPrice(String(spc.promoPrice));
    setSpcPreset(spc.imagePreset || 'heroCatering');
    setSpcMediaUrl(spc.mediaUrl || '');
    setSpcMediaType(spc.mediaType);
    setSpcError('');
    setSpecialModalOpen(true);
  };

  const saveSpecial = () => {
    const promo = parseFloat(spcPromoPrice);
    const orig = parseFloat(spcOrigPrice);
    if (!spcTitle.trim() || isNaN(promo) || promo <= 0) {
      setSpcError('Please enter a special title and promo price.');
      return;
    }
    const payload = {
      title: spcTitle.trim(),
      badgeText: spcBadge.trim() || 'SPECIAL OFFER',
      description: spcDesc.trim() || 'Limited-time offer from Coonty Kitchen.',
      originalPrice: !isNaN(orig) && orig > 0 ? orig : undefined,
      promoPrice: promo,
      imagePreset: spcPreset,
      mediaUrl: spcMediaUrl.trim() || undefined,
      mediaType: spcMediaType,
      active: true,
    };
    if (editingSpecialId) {
      updateSpecial(editingSpecialId, payload);
    } else {
      addSpecial(payload);
    }
    setSpecialModalOpen(false);
  };

  const handleSaveSettings = () => {
    const fee = parseFloat(deliveryFeeStr);
    updateSiteContent({
      heroEyebrow: heroEyebrow.trim() || siteContent.heroEyebrow,
      heroTitlePrefix: heroPrefix.trim() || siteContent.heroTitlePrefix,
      heroTitleHighlight: heroHighlight.trim() || siteContent.heroTitleHighlight,
      heroTitleSuffix: heroSuffix.trim() || siteContent.heroTitleSuffix,
      heroSubtitle: heroSub.trim() || siteContent.heroSubtitle,
      heroPrimaryBtnText: heroPrimaryBtn.trim() || siteContent.heroPrimaryBtnText,
      heroSecondaryBtnText: heroSecondaryBtn.trim() || siteContent.heroSecondaryBtnText,
      heroBadgeText: heroBadge.trim(),
      heroMediaUrl: heroMediaUrl.trim() || undefined,
      heroMediaType,
      trustPillars: trustPillars.filter((p) => p.label.trim().length > 0),
      aboutEyebrow: aboutEyebrow.trim() || siteContent.aboutEyebrow,
      aboutTitleMain: aboutTitleMain.trim() || siteContent.aboutTitleMain,
      aboutTitleHighlight: aboutTitleHighlight.trim() || siteContent.aboutTitleHighlight,
      aboutCaptionText: aboutCaptionText.trim(),
      aboutMediaUrl: aboutMediaUrl.trim() || undefined,
      aboutMediaType,
      aboutStory: aboutStory.trim() || siteContent.aboutStory,
      aboutHighlights: aboutHighlights.filter((h) => h.title.trim().length > 0),
      servicesEyebrow: servicesEyebrow.trim() || siteContent.servicesEyebrow,
      servicesTitle: servicesTitle.trim() || siteContent.servicesTitle,
      servicesSubtitle: servicesSubtitle.trim() || siteContent.servicesSubtitle,
      serviceCards: serviceCards.filter((s) => s.title.trim().length > 0),
      cateringPackages: cateringPackages.filter((p) => p.label.trim().length > 0),
      cateringGuestPresets: guestPresetsStr
        .split(',')
        .map((n) => parseInt(n.trim(), 10))
        .filter((n) => !isNaN(n) && n > 0),
      cateringEstimateNote:
        cateringEstimateNote.trim() || siteContent.cateringEstimateNote,
      cateringPerksTitle: cateringPerksTitle.trim() || siteContent.cateringPerksTitle,
      cateringPerks: cateringPerks.map((p) => p.trim()).filter(Boolean),
      menuEyebrow: menuEyebrow.trim() || siteContent.menuEyebrow,
      menuTitleMain: menuTitleMain.trim() || siteContent.menuTitleMain,
      menuTitleHighlight: menuTitleHighlight.trim() || siteContent.menuTitleHighlight,
      menuSubtitle: menuSubtitle.trim() || siteContent.menuSubtitle,
      menuBtnText: menuBtnText.trim() || siteContent.menuBtnText,
      menuCollageBadge: menuCollageBadge.trim(),
      menuDietaryItems: menuDietaryItems.filter((d) => d.label.trim().length > 0),
      menuCollageItems,
      contactEmail: contactEmail.trim() || siteContent.contactEmail,
      whatsappNumber: whatsappNumber.trim() || siteContent.whatsappNumber,
      kitchenHours: kitchenHours.trim() || siteContent.kitchenHours,
      deliveryFee: isNaN(fee) || fee < 0 ? 4.5 : fee,
      currencySymbol: currencySymbol.trim() || '$',
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

  // PIN Login Screen
  if (!isUnlocked) {
    return (
      <View style={styles.lockScreen}>
        <View style={styles.lockCard}>
          <View style={styles.lockIconCircle}>
            <Ionicons name="shield-checkmark" size={28} color={Colors.forestGreen} />
          </View>
          <Text style={styles.lockTitle}>Coonty Admin Portal</Text>
          <Text style={styles.lockSubtitle}>
            Manage specials, upload food & cake photos or videos, update prices,
            and reply to customer orders on WhatsApp or Email.
          </Text>

          <TextInput
            value={pinInput}
            onChangeText={setPinInput}
            placeholder="Enter Admin PIN (Demo: 1234)"
            placeholderTextColor={Colors.textMuted}
            secureTextEntry
            keyboardType="number-pad"
            style={styles.pinInput}
            onSubmitEditing={handleUnlock}
          />
          {pinError ? <Text style={styles.errorText}>{pinError}</Text> : null}

          <TouchableOpacity
            style={styles.unlockBtn}
            activeOpacity={0.85}
            onPress={handleUnlock}
          >
            <Text style={styles.unlockBtnText}>Enter Dashboard</Text>
            <Ionicons name="arrow-forward" size={16} color={Colors.white} />
          </TouchableOpacity>

          <Text style={styles.pinHint}>
            {isCloudBackendConfigured()
              ? 'Connected to Neon Cloud Backend'
              : 'Local Preview Mode · Default PIN: 1234'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Admin Header Band */}
        <View style={styles.headerBand}>
          <View style={[styles.container, isDesktop && styles.containerDesktop]}>
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.eyebrow}>COONTY ADMIN DASHBOARD</Text>
                <Text style={[styles.title, isDesktop && styles.titleDesktop]}>
                  Kitchen & Store{' '}
                  <Text style={styles.serifItalicGreen}>Control Center</Text>
                </Text>
              </View>

              <View style={styles.headerBtns}>
                <TouchableOpacity
                  style={styles.previewSiteBtn}
                  onPress={() => setActiveTab('home')}
                >
                  <Ionicons name="eye-outline" size={16} color={Colors.forestDark} />
                  <Text style={styles.previewSiteText}>View Website</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.lockOutBtn}
                  onPress={() => {
                    setIsUnlocked(false);
                    setPinInput('');
                  }}
                >
                  <Ionicons name="lock-closed-outline" size={16} color={Colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Admin Sub-tabs */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.subTabsRow}
            >
              {(
                [
                  { key: 'overview', label: 'Overview', icon: 'grid-outline' },
                  {
                    key: 'specials',
                    label: `Specials (${specials.filter((s) => s.active).length})`,
                    icon: 'pricetag-outline',
                  },
                  { key: 'menu', label: `Menu (${menuItems.length})`, icon: 'restaurant-outline' },
                  {
                    key: 'orders',
                    label: `Orders & Quotes (${orders.length + inquiries.length})`,
                    icon: 'receipt-outline',
                  },
                  { key: 'settings', label: 'Site Settings', icon: 'settings-outline' },
                ] as const
              ).map((tab) => {
                const active = section === tab.key;
                return (
                  <TouchableOpacity
                    key={tab.key}
                    style={[styles.subTab, active && styles.subTabActive]}
                    onPress={() => setSection(tab.key)}
                  >
                    <Ionicons
                      name={tab.icon}
                      size={15}
                      color={active ? Colors.white : Colors.forestDark}
                    />
                    <Text style={[styles.subTabText, active && styles.subTabTextActive]}>
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>

        {/* Main Admin Content */}
        <View style={styles.bodyOuter}>
          <View style={[styles.container, isDesktop && styles.containerDesktop]}>
            {/* 1. OVERVIEW */}
            {section === 'overview' && (
              <View style={{ gap: 22 }}>
                <View style={styles.kpiGrid}>
                  <View style={[styles.kpiCard, isDesktop && styles.kpiCardDesktop]}>
                    <Text style={styles.kpiLabel}>ACTIVE SPECIALS</Text>
                    <Text style={styles.kpiValue}>
                      {specials.filter((s) => s.active).length}
                    </Text>
                    <Text style={styles.kpiSub}>Shown live on Home</Text>
                  </View>

                  <View style={[styles.kpiCard, isDesktop && styles.kpiCardDesktop]}>
                    <Text style={styles.kpiLabel}>MENU ITEMS</Text>
                    <Text style={styles.kpiValue}>{menuItems.length}</Text>
                    <Text style={styles.kpiSub}>
                      {menuItems.filter((m) => m.available !== false).length} in stock
                    </Text>
                  </View>

                  <View style={[styles.kpiCard, isDesktop && styles.kpiCardDesktop]}>
                    <Text style={styles.kpiLabel}>ORDERS & QUOTES</Text>
                    <Text style={styles.kpiValue}>
                      {orders.length + inquiries.length}
                    </Text>
                    <Text style={styles.kpiSub}>
                      {orders.length} orders · {inquiries.length} quotes
                    </Text>
                  </View>

                  <View style={[styles.kpiCard, isDesktop && styles.kpiCardDesktop]}>
                    <Text style={styles.kpiLabel}>ORDER REVENUE</Text>
                    <Text style={styles.kpiValue}>
                      {cur}
                      {totalRevenue.toFixed(2)}
                    </Text>
                    <Text style={styles.kpiSub}>From placed orders</Text>
                  </View>
                </View>

                <View style={styles.quickActionsCard}>
                  <Text style={styles.cardHeading}>Quick Admin Actions</Text>
                  <View style={styles.quickActionRow}>
                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={() => {
                        setSection('specials');
                        openAddSpecial();
                      }}
                    >
                      <Ionicons name="pricetag-outline" size={16} color={Colors.white} />
                      <Text style={styles.primaryBtnText}>Create New Special</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={() => {
                        setSection('menu');
                        openAddModal();
                      }}
                    >
                      <Text style={styles.secondaryBtnText}>+ Add Dish / Cake / Video</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.secondaryBtn}
                      onPress={() => setSection('settings')}
                    >
                      <Text style={styles.secondaryBtnText}>WhatsApp, Email & Hours</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}

            {/* 2. SPECIALS MANAGER (With Photo & Video Upload!) */}
            {section === 'specials' && (
              <View style={{ gap: 16 }}>
                <View style={styles.sectionTopBar}>
                  <View>
                    <Text style={styles.cardHeading}>Editable Specials & Video Deals</Text>
                    <Text style={styles.cardSub}>
                      Post weekend deals, holiday cake bundles, or short food videos. Toggle Active/Hidden anytime.
                    </Text>
                  </View>
                  <TouchableOpacity style={styles.primaryBtn} onPress={openAddSpecial}>
                    <Ionicons name="add" size={18} color={Colors.white} />
                    <Text style={styles.primaryBtnText}>Add Special</Text>
                  </TouchableOpacity>
                </View>

                <View style={isDesktop ? styles.menuAdminGrid : { gap: 12 }}>
                  {specials.map((spc) => (
                    <View
                      key={spc.id}
                      style={[
                        styles.adminMenuCard,
                        isDesktop && styles.adminMenuCardDesktop,
                        !spc.active && styles.soldOutCard,
                      ]}
                    >
                      <MediaView
                        imageSource={spc.image}
                        videoUrl={spc.mediaType === 'video' ? spc.mediaUrl : undefined}
                        mediaType={spc.mediaType}
                        style={styles.adminMenuImg}
                      />
                      <View style={styles.adminMenuBody}>
                        <View style={styles.adminMenuTop}>
                          <Text style={styles.catLabel} numberOfLines={1}>
                            {spc.badgeText}
                          </Text>
                          <TouchableOpacity
                            style={[
                              styles.statusPill,
                              spc.active ? styles.statusInStock : styles.statusSoldOut,
                            ]}
                            onPress={() =>
                              updateSpecial(spc.id, { active: !spc.active })
                            }
                          >
                            <Text
                              style={[
                                styles.statusPillText,
                                spc.active
                                  ? { color: Colors.forestGreen }
                                  : { color: Colors.danger },
                              ]}
                            >
                              {spc.active ? 'Active' : 'Hidden'}
                            </Text>
                          </TouchableOpacity>
                        </View>

                        <Text style={styles.adminItemName} numberOfLines={1}>
                          {spc.title}
                        </Text>
                        <Text style={styles.adminItemPrice}>
                          {cur}
                          {spc.promoPrice.toFixed(2)}{' '}
                          {spc.originalPrice
                            ? `(was ${cur}${spc.originalPrice.toFixed(2)})`
                            : ''}
                        </Text>

                        <View style={styles.adminItemActions}>
                          <TouchableOpacity
                            style={styles.editSmallBtn}
                            onPress={() => openEditSpecial(spc)}
                          >
                            <Ionicons name="create-outline" size={15} color={Colors.forestDark} />
                            <Text style={styles.editSmallText}>Edit</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.deleteSmallBtn}
                            onPress={() => deleteSpecial(spc.id)}
                          >
                            <Ionicons name="trash-outline" size={15} color={Colors.danger} />
                            <Text style={styles.deleteSmallText}>Delete</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* 3. MENU MANAGER */}
            {section === 'menu' && (
              <View style={{ gap: 16 }}>
                <View style={styles.sectionTopBar}>
                  <View>
                    <Text style={styles.cardHeading}>Menu & Catalog Manager</Text>
                    <Text style={styles.cardSub}>
                      Add, edit, attach photos or videos, mark sold out, or remove items.
                    </Text>
                  </View>
                  <TouchableOpacity style={styles.primaryBtn} onPress={openAddModal}>
                    <Ionicons name="add" size={18} color={Colors.white} />
                    <Text style={styles.primaryBtnText}>Add New Item</Text>
                  </TouchableOpacity>
                </View>

                <View style={isDesktop ? styles.menuAdminGrid : { gap: 12 }}>
                  {menuItems.map((item) => {
                    const isAvailable = item.available !== false;
                    return (
                      <View
                        key={item.id}
                        style={[
                          styles.adminMenuCard,
                          isDesktop && styles.adminMenuCardDesktop,
                          !isAvailable && styles.soldOutCard,
                        ]}
                      >
                        <MediaView
                          imageSource={item.image}
                          videoUrl={item.videoUrl}
                          mediaType={item.videoUrl ? 'video' : 'image'}
                          style={styles.adminMenuImg}
                        />
                        <View style={styles.adminMenuBody}>
                          <View style={styles.adminMenuTop}>
                            <Text style={styles.catLabel}>
                              {item.category.toUpperCase()}
                            </Text>
                            <TouchableOpacity
                              style={[
                                styles.statusPill,
                                isAvailable ? styles.statusInStock : styles.statusSoldOut,
                              ]}
                              onPress={() =>
                                updateMenuItem(item.id, { available: !isAvailable })
                              }
                            >
                              <Text
                                style={[
                                  styles.statusPillText,
                                  isAvailable
                                    ? { color: Colors.forestGreen }
                                    : { color: Colors.danger },
                                ]}
                              >
                                {isAvailable ? 'In Stock' : 'Sold Out'}
                              </Text>
                            </TouchableOpacity>
                          </View>

                          <Text style={styles.adminItemName} numberOfLines={1}>
                            {item.name}
                          </Text>
                          <Text style={styles.adminItemPrice}>
                            {cur}
                            {item.price.toFixed(2)} · {item.unit}
                          </Text>

                          <View style={styles.adminItemActions}>
                            <TouchableOpacity
                              style={styles.editSmallBtn}
                              onPress={() => openEditModal(item)}
                            >
                              <Ionicons name="create-outline" size={15} color={Colors.forestDark} />
                              <Text style={styles.editSmallText}>Edit</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={styles.deleteSmallBtn}
                              onPress={() => deleteMenuItem(item.id)}
                            >
                              <Ionicons name="trash-outline" size={15} color={Colors.danger} />
                              <Text style={styles.deleteSmallText}>Delete</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {/* 4. ORDERS & CATERING QUOTES (With 1-tap WhatsApp & Email Reply!) */}
            {section === 'orders' && (
              <View style={isDesktop ? styles.twoColSplit : { gap: 24 }}>
                <View style={{ flex: 1, gap: 12 }}>
                  <Text style={styles.cardHeading}>Individual & Cake Orders</Text>
                  {orders.length === 0 ? (
                    <View style={styles.emptyAdminCard}>
                      <Text style={styles.emptyAdminText}>
                        No orders yet. Customer orders placed via WhatsApp or Email will
                        appear here for status tracking.
                      </Text>
                    </View>
                  ) : (
                    orders.map((ord) => (
                      <View key={ord.id} style={styles.recordCard}>
                        <View style={styles.recordTop}>
                          <Text style={styles.recordTitle}>
                            #{ord.id} · {ord.customerName}
                          </Text>
                          <Text style={styles.recordAmount}>
                            {cur}
                            {ord.total.toFixed(2)}
                          </Text>
                        </View>
                        <Text style={styles.recordMeta}>
                          {ord.fulfillment === 'delivery' ? 'Delivery' : 'Pickup'} ·{' '}
                          {ord.address} · via {ord.sendChannel.toUpperCase()}
                        </Text>
                        <Text style={styles.recordItems}>
                          {ord.items
                            .map((i) => `${i.quantity}× ${i.menuItem.name}`)
                            .join(', ')}
                        </Text>

                        <View style={styles.statusRow}>
                          {ORDER_STATUSES.map((st) => (
                            <TouchableOpacity
                              key={st}
                              style={[
                                styles.statusChip,
                                ord.status === st && styles.statusChipActive,
                              ]}
                              onPress={() => updateOrderStatus(ord.id, st)}
                            >
                              <Text
                                style={[
                                  styles.statusChipText,
                                  ord.status === st && styles.statusChipTextActive,
                                ]}
                              >
                                {st}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>

                        <View style={styles.replyRow}>
                          {ord.customerPhone ? (
                            <TouchableOpacity
                              style={styles.waReplyBtn}
                              onPress={() =>
                                openExternalUrl(
                                  formatWhatsAppUrl(
                                    ord.customerPhone,
                                    `Hi ${ord.customerName}, your Coonty order #${ord.id} is now: ${ord.status}!`
                                  )
                                )
                              }
                            >
                              <Ionicons name="logo-whatsapp" size={14} color={Colors.white} />
                              <Text style={styles.replyBtnText}>Reply WhatsApp</Text>
                            </TouchableOpacity>
                          ) : null}
                          {ord.customerEmail ? (
                            <TouchableOpacity
                              style={styles.emailReplyBtn}
                              onPress={() =>
                                openExternalUrl(
                                  formatMailtoUrl(
                                    ord.customerEmail || '',
                                    `Update on Coonty Order #${ord.id}`,
                                    `Hi ${ord.customerName},\n\nYour Coonty order #${ord.id} status is now: ${ord.status}.`
                                  )
                                )
                              }
                            >
                              <Ionicons name="mail-outline" size={14} color={Colors.white} />
                              <Text style={styles.replyBtnText}>Email Customer</Text>
                            </TouchableOpacity>
                          ) : null}
                        </View>
                      </View>
                    ))
                  )}
                </View>

                <View style={{ flex: 1, gap: 12 }}>
                  <Text style={styles.cardHeading}>Catering & Cake Quote Requests</Text>
                  {inquiries.length === 0 ? (
                    <View style={styles.emptyAdminCard}>
                      <Text style={styles.emptyAdminText}>
                        No quote requests yet. Inquiries sent via WhatsApp or Email on
                        the Catering page will appear here.
                      </Text>
                    </View>
                  ) : (
                    inquiries.map((inq) => (
                      <View key={inq.id} style={styles.recordCard}>
                        <View style={styles.recordTop}>
                          <Text style={styles.recordTitle}>{inq.serviceType}</Text>
                          <Text style={styles.recordAmount}>{inq.estimatedRange}</Text>
                        </View>
                        <Text style={styles.recordMeta}>
                          {inq.customerName} ({inq.contact}) · {inq.guestCount} guests ·{' '}
                          {inq.eventDate}
                        </Text>
                        {inq.notes ? (
                          <Text style={styles.recordItems}>Notes: {inq.notes}</Text>
                        ) : null}

                        <View style={styles.statusRow}>
                          {INQUIRY_STATUSES.map((st) => (
                            <TouchableOpacity
                              key={st}
                              style={[
                                styles.statusChip,
                                inq.status === st && styles.statusChipActive,
                              ]}
                              onPress={() => updateInquiryStatus(inq.id, st)}
                            >
                              <Text
                                style={[
                                  styles.statusChipText,
                                  inq.status === st && styles.statusChipTextActive,
                                ]}
                              >
                                {st}
                              </Text>
                            </TouchableOpacity>
                          ))}
                        </View>
                      </View>
                    ))
                  )}
                </View>
              </View>
            )}

            {/* 5. SITE SETTINGS (Including WhatsApp Number, Email & Currency!) */}
            {section === 'settings' && (
              <View style={styles.settingsCard}>
                <Text style={styles.cardHeading}>Website Content & Contact Settings</Text>
                <Text style={styles.cardSub}>
                  Update your WhatsApp order number, kitchen email, currency, hours, and homepage text.
                </Text>

                <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>WhatsApp Business Number (with country code)</Text>
                    <TextInput
                      value={whatsappNumber}
                      onChangeText={setWhatsappNumber}
                      placeholder="e.g. 264811234567"
                      style={styles.input}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>Kitchen Notification Email</Text>
                    <TextInput
                      value={contactEmail}
                      onChangeText={setContactEmail}
                      placeholder="hello@coonty.com"
                      style={styles.input}
                    />
                  </View>
                  <View style={{ flex: 0.55 }}>
                    <Text style={styles.fieldLabel}>Currency</Text>
                    <TextInput
                      value={currencySymbol}
                      onChangeText={setCurrencySymbol}
                      placeholder="$ / N$ / R"
                      style={styles.input}
                    />
                  </View>
                </View>

                <View style={styles.heroEditorBox}>
                  <Text style={styles.heroEditorHeading}>Main Page Hero Section</Text>
                  <Text style={styles.cardSub}>
                    Edit the top banner text, buttons, floating badge, and upload a Hero Photo or autoplaying Hero Video.
                  </Text>

                  <View style={isDesktop ? styles.heroMediaEditorRow : { gap: 12, marginTop: 12 }}>
                    <MediaView
                      imageSource={
                        heroMediaUrl && heroMediaType === 'image'
                          ? { uri: heroMediaUrl }
                          : IMAGES.heroCatering
                      }
                      videoUrl={heroMediaType === 'video' ? heroMediaUrl : undefined}
                      mediaType={heroMediaType}
                      style={styles.heroPreviewThumb}
                      borderRadius={16}
                    />
                    <View style={{ flex: 1 }}>
                      {Platform.OS === 'web' && (
                        <TouchableOpacity
                          style={styles.uploadBtn}
                          onPress={() =>
                            triggerWebFilePicker((url, mediaType) => {
                              setHeroMediaUrl(url);
                              setHeroMediaType(mediaType);
                            })
                          }
                        >
                          <Ionicons name="cloud-upload-outline" size={18} color={Colors.forestGreen} />
                          <Text style={styles.uploadBtnText}>
                            {uploadingMedia
                              ? 'Uploading...'
                              : 'Upload Hero Photo or Video (.jpg, .png, .mp4)'}
                          </Text>
                        </TouchableOpacity>
                      )}
                      <TextInput
                        value={heroMediaUrl}
                        onChangeText={(txt) => {
                          setHeroMediaUrl(txt);
                          if (/\.(mp4|webm|mov)(\?|$)/i.test(txt)) {
                            setHeroMediaType('video');
                          }
                        }}
                        placeholder="Or paste Hero Image / Video URL (leave empty for default)"
                        placeholderTextColor={Colors.textMuted}
                        style={styles.input}
                      />
                      <View style={styles.chipRow}>
                        <TouchableOpacity
                          style={[
                            styles.choiceChip,
                            heroMediaType === 'image' && styles.choiceChipActive,
                          ]}
                          onPress={() => setHeroMediaType('image')}
                        >
                          <Text
                            style={[
                              styles.choiceChipText,
                              heroMediaType === 'image' && styles.choiceChipTextActive,
                            ]}
                          >
                            Hero Photo
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[
                            styles.choiceChip,
                            heroMediaType === 'video' && styles.choiceChipActive,
                          ]}
                          onPress={() => setHeroMediaType('video')}
                        >
                          <Text
                            style={[
                              styles.choiceChipText,
                              heroMediaType === 'video' && styles.choiceChipTextActive,
                            ]}
                          >
                            Hero Video (Autoplay)
                          </Text>
                        </TouchableOpacity>
                        {heroMediaUrl ? (
                          <TouchableOpacity
                            style={styles.choiceChip}
                            onPress={() => {
                              setHeroMediaUrl('');
                              setHeroMediaType('image');
                            }}
                          >
                            <Text style={styles.choiceChipText}>Use Default Photo</Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    </View>
                  </View>

                  <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Top Eyebrow Label</Text>
                      <TextInput
                        value={heroEyebrow}
                        onChangeText={setHeroEyebrow}
                        placeholder="COONTY CULINARY STUDIO"
                        style={styles.input}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Floating Photo Pill Text</Text>
                      <TextInput
                        value={heroBadge}
                        onChangeText={setHeroBadge}
                        placeholder="Freshly Made Daily"
                        style={styles.input}
                      />
                    </View>
                  </View>

                  <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Hero Headline (Line 1)</Text>
                      <TextInput
                        value={heroPrefix}
                        onChangeText={setHeroPrefix}
                        style={styles.input}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Hero Green Highlight</Text>
                      <TextInput
                        value={heroHighlight}
                        onChangeText={setHeroHighlight}
                        style={styles.input}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Hero Ending</Text>
                      <TextInput
                        value={heroSuffix}
                        onChangeText={setHeroSuffix}
                        style={styles.input}
                      />
                    </View>
                  </View>

                  <Text style={styles.fieldLabel}>Hero Subtitle</Text>
                  <TextInput
                    value={heroSub}
                    onChangeText={setHeroSub}
                    style={[styles.input, styles.textArea]}
                    multiline
                  />

                  <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Primary Button Text</Text>
                      <TextInput
                        value={heroPrimaryBtn}
                        onChangeText={setHeroPrimaryBtn}
                        placeholder="Order Food"
                        style={styles.input}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Secondary Button Text</Text>
                      <TextInput
                        value={heroSecondaryBtn}
                        onChangeText={setHeroSecondaryBtn}
                        placeholder="Book Catering"
                        style={styles.input}
                      />
                    </View>
                  </View>
                </View>

                {/* TRUST PILLARS EDITOR */}
                <View style={styles.heroEditorBox}>
                  <View style={styles.sectionTopBar}>
                    <View>
                      <Text style={styles.heroEditorHeading}>
                        Trust Pillars Strip (Below Hero)
                      </Text>
                      <Text style={styles.cardSub}>
                        Edit each label, choose an icon, or add/remove pillars (up to 6).
                      </Text>
                    </View>
                    {trustPillars.length < 6 && (
                      <TouchableOpacity
                        style={styles.editSmallBtn}
                        onPress={() =>
                          setTrustPillars((prev) => [
                            ...prev,
                            {
                              id: `pil-${Date.now()}`,
                              label: 'New Highlight',
                              icon: 'sparkles-outline',
                            },
                          ])
                        }
                      >
                        <Ionicons name="add" size={15} color={Colors.forestDark} />
                        <Text style={styles.editSmallText}>Add Pillar</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={{ gap: 10, marginTop: 12 }}>
                    {trustPillars.map((pillar, idx) => (
                      <View key={pillar.id} style={styles.pillarRowCard}>
                        <View style={styles.pillarTopRow}>
                          <TextInput
                            value={pillar.label}
                            onChangeText={(txt) =>
                              setTrustPillars((prev) =>
                                prev.map((p, i) => (i === idx ? { ...p, label: txt } : p))
                              )
                            }
                            placeholder="Pillar label (e.g., Fresh Ingredients)"
                            style={[styles.input, { flex: 1, marginBottom: 0 }]}
                          />
                          <TouchableOpacity
                            style={styles.deleteSmallBtn}
                            onPress={() =>
                              setTrustPillars((prev) => prev.filter((_, i) => i !== idx))
                            }
                          >
                            <Ionicons name="trash-outline" size={15} color={Colors.danger} />
                          </TouchableOpacity>
                        </View>
                        <View style={styles.iconPickerRow}>
                          {PILLAR_ICONS.map((ic) => {
                            const selected = pillar.icon === ic;
                            return (
                              <TouchableOpacity
                                key={ic}
                                style={[
                                  styles.iconChoice,
                                  selected && styles.iconChoiceActive,
                                ]}
                                onPress={() =>
                                  setTrustPillars((prev) =>
                                    prev.map((p, i) => (i === idx ? { ...p, icon: ic } : p))
                                  )
                                }
                              >
                                <Ionicons
                                  name={ic}
                                  size={16}
                                  color={selected ? Colors.white : Colors.forestDark}
                                />
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </View>
                    ))}
                  </View>
                </View>

                {/* ABOUT COONTY SECTION EDITOR */}
                <View style={styles.heroEditorBox}>
                  <Text style={styles.heroEditorHeading}>About Coonty Section</Text>
                  <Text style={styles.cardSub}>
                    Edit the organic left photo/video, tilted caption, heading, story, and 4 highlight cards.
                  </Text>

                  <View
                    style={
                      isDesktop ? styles.heroMediaEditorRow : { gap: 12, marginTop: 12 }
                    }
                  >
                    <MediaView
                      imageSource={
                        aboutMediaUrl && aboutMediaType === 'image'
                          ? { uri: aboutMediaUrl }
                          : IMAGES.aboutTable
                      }
                      videoUrl={aboutMediaType === 'video' ? aboutMediaUrl : undefined}
                      mediaType={aboutMediaType}
                      style={styles.heroPreviewThumb}
                      borderRadius={16}
                    />
                    <View style={{ flex: 1 }}>
                      {Platform.OS === 'web' && (
                        <TouchableOpacity
                          style={styles.uploadBtn}
                          onPress={() =>
                            triggerWebFilePicker((url, mediaType) => {
                              setAboutMediaUrl(url);
                              setAboutMediaType(mediaType);
                            })
                          }
                        >
                          <Ionicons
                            name="cloud-upload-outline"
                            size={18}
                            color={Colors.forestGreen}
                          />
                          <Text style={styles.uploadBtnText}>
                            {uploadingMedia
                              ? 'Uploading...'
                              : 'Upload About Photo or Video (.jpg, .png, .mp4)'}
                          </Text>
                        </TouchableOpacity>
                      )}
                      <TextInput
                        value={aboutMediaUrl}
                        onChangeText={(txt) => {
                          setAboutMediaUrl(txt);
                          if (/\.(mp4|webm|mov)(\?|$)/i.test(txt)) {
                            setAboutMediaType('video');
                          }
                        }}
                        placeholder="Or paste About Image / Video URL"
                        placeholderTextColor={Colors.textMuted}
                        style={styles.input}
                      />
                      <View style={styles.chipRow}>
                        <TouchableOpacity
                          style={[
                            styles.choiceChip,
                            aboutMediaType === 'image' && styles.choiceChipActive,
                          ]}
                          onPress={() => setAboutMediaType('image')}
                        >
                          <Text
                            style={[
                              styles.choiceChipText,
                              aboutMediaType === 'image' && styles.choiceChipTextActive,
                            ]}
                          >
                            About Photo
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[
                            styles.choiceChip,
                            aboutMediaType === 'video' && styles.choiceChipActive,
                          ]}
                          onPress={() => setAboutMediaType('video')}
                        >
                          <Text
                            style={[
                              styles.choiceChipText,
                              aboutMediaType === 'video' && styles.choiceChipTextActive,
                            ]}
                          >
                            About Video (Autoplay)
                          </Text>
                        </TouchableOpacity>
                        {aboutMediaUrl ? (
                          <TouchableOpacity
                            style={styles.choiceChip}
                            onPress={() => {
                              setAboutMediaUrl('');
                              setAboutMediaType('image');
                            }}
                          >
                            <Text style={styles.choiceChipText}>Use Default Photo</Text>
                          </TouchableOpacity>
                        ) : null}
                      </View>
                    </View>
                  </View>

                  <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Eyebrow Label</Text>
                      <TextInput
                        value={aboutEyebrow}
                        onChangeText={setAboutEyebrow}
                        style={styles.input}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Tilted Caption (top-left of photo)</Text>
                      <TextInput
                        value={aboutCaptionText}
                        onChangeText={setAboutCaptionText}
                        placeholder="More than just food..."
                        style={styles.input}
                      />
                    </View>
                  </View>

                  <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Main Heading</Text>
                      <TextInput
                        value={aboutTitleMain}
                        onChangeText={setAboutTitleMain}
                        style={styles.input}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Italic Green Highlight</Text>
                      <TextInput
                        value={aboutTitleHighlight}
                        onChangeText={setAboutTitleHighlight}
                        style={styles.input}
                      />
                    </View>
                  </View>

                  <Text style={styles.fieldLabel}>About Coonty Story</Text>
                  <TextInput
                    value={aboutStory}
                    onChangeText={setAboutStory}
                    style={[styles.input, styles.textArea]}
                    multiline
                  />

                  <View style={[styles.sectionTopBar, { marginTop: 10 }]}>
                    <Text style={styles.fieldLabel}>Highlight Cards (2×2 Grid)</Text>
                    {aboutHighlights.length < 6 && (
                      <TouchableOpacity
                        style={styles.editSmallBtn}
                        onPress={() =>
                          setAboutHighlights((prev) => [
                            ...prev,
                            {
                              id: `hl-${Date.now()}`,
                              title: 'New Feature',
                              icon: 'star-outline',
                              tone: 'sage',
                            },
                          ])
                        }
                      >
                        <Ionicons name="add" size={14} color={Colors.forestDark} />
                        <Text style={styles.editSmallText}>Add Card</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={{ gap: 10, marginTop: 8 }}>
                    {aboutHighlights.map((hl, idx) => (
                      <View key={hl.id} style={styles.pillarRowCard}>
                        <View style={styles.pillarTopRow}>
                          <TextInput
                            value={hl.title}
                            onChangeText={(txt) =>
                              setAboutHighlights((prev) =>
                                prev.map((h, i) => (i === idx ? { ...h, title: txt } : h))
                              )
                            }
                            placeholder="Feature title"
                            style={[styles.input, { flex: 1, marginBottom: 0 }]}
                          />
                          <TouchableOpacity
                            style={[
                              styles.choiceChip,
                              hl.tone === 'sage'
                                ? { backgroundColor: Colors.badgeSage }
                                : { backgroundColor: Colors.badgeWarm },
                            ]}
                            onPress={() =>
                              setAboutHighlights((prev) =>
                                prev.map((h, i) =>
                                  i === idx
                                    ? { ...h, tone: h.tone === 'sage' ? 'warm' : 'sage' }
                                    : h
                                )
                              )
                            }
                          >
                            <Text style={styles.choiceChipText}>
                              {hl.tone === 'sage' ? 'Green' : 'Warm'}
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.deleteSmallBtn}
                            onPress={() =>
                              setAboutHighlights((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                          >
                            <Ionicons name="trash-outline" size={15} color={Colors.danger} />
                          </TouchableOpacity>
                        </View>
                        <View style={styles.iconPickerRow}>
                          {PILLAR_ICONS.map((ic) => {
                            const selected = hl.icon === ic;
                            return (
                              <TouchableOpacity
                                key={ic}
                                style={[
                                  styles.iconChoice,
                                  selected && styles.iconChoiceActive,
                                ]}
                                onPress={() =>
                                  setAboutHighlights((prev) =>
                                    prev.map((h, i) => (i === idx ? { ...h, icon: ic } : h))
                                  )
                                }
                              >
                                <Ionicons
                                  name={ic}
                                  size={16}
                                  color={selected ? Colors.white : Colors.forestDark}
                                />
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </View>
                    ))}
                  </View>
                </View>

                {/* OUR SERVICES SECTION EDITOR */}
                <View style={styles.heroEditorBox}>
                  <View style={styles.sectionTopBar}>
                    <View>
                      <Text style={styles.heroEditorHeading}>
                        Our Services Section (Home Page)
                      </Text>
                      <Text style={styles.cardSub}>
                        Edit the heading, subtitle, and each service card (title, description, photo/video, accent color).
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.editSmallBtn}
                      onPress={() =>
                        setServiceCards((prev) => [
                          ...prev,
                          {
                            id: `srv-${Date.now()}`,
                            title: 'New Service',
                            description: 'Describe what Coonty offers here.',
                            imagePreset: 'heroCatering',
                            mediaType: 'image',
                            accentColor: '#487A35',
                            actionType: 'catering',
                            targetCateringType:
                              cateringPackages[0]?.label || 'Full Event Catering',
                          },
                        ])
                      }
                    >
                      <Ionicons name="add" size={15} color={Colors.forestDark} />
                      <Text style={styles.editSmallText}>Add Service</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                    <View style={{ flex: 0.7 }}>
                      <Text style={styles.fieldLabel}>Eyebrow</Text>
                      <TextInput
                        value={servicesEyebrow}
                        onChangeText={setServicesEyebrow}
                        style={styles.input}
                      />
                    </View>
                    <View style={{ flex: 1.3 }}>
                      <Text style={styles.fieldLabel}>Section Heading</Text>
                      <TextInput
                        value={servicesTitle}
                        onChangeText={setServicesTitle}
                        style={styles.input}
                      />
                    </View>
                  </View>

                  <Text style={styles.fieldLabel}>Section Subtitle</Text>
                  <TextInput
                    value={servicesSubtitle}
                    onChangeText={setServicesSubtitle}
                    style={[styles.input, styles.textArea]}
                    multiline
                  />

                  <View style={{ gap: 12, marginTop: 8 }}>
                    {serviceCards.map((card, idx) => {
                      const fallbackImg =
                        (card.imagePreset && IMAGES[card.imagePreset]) ||
                        IMAGES.heroCatering;
                      return (
                        <View key={card.id} style={styles.pillarRowCard}>
                          <View style={styles.pillarTopRow}>
                            <MediaView
                              imageSource={
                                card.mediaUrl && card.mediaType !== 'video'
                                  ? { uri: card.mediaUrl }
                                  : fallbackImg
                              }
                              videoUrl={
                                card.mediaType === 'video' ? card.mediaUrl : undefined
                              }
                              mediaType={card.mediaType || 'image'}
                              style={styles.serviceThumbSmall}
                              borderRadius={10}
                              showMuteToggle={false}
                            />
                            <View style={{ flex: 1, gap: 6 }}>
                              <TextInput
                                value={card.title}
                                onChangeText={(txt) =>
                                  setServiceCards((prev) =>
                                    prev.map((c, i) =>
                                      i === idx ? { ...c, title: txt } : c
                                    )
                                  )
                                }
                                placeholder="Service title"
                                style={[styles.input, { marginBottom: 0 }]}
                              />
                              <TextInput
                                value={card.description}
                                onChangeText={(txt) =>
                                  setServiceCards((prev) =>
                                    prev.map((c, i) =>
                                      i === idx ? { ...c, description: txt } : c
                                    )
                                  )
                                }
                                placeholder="Short description"
                                style={[styles.input, { marginBottom: 0 }]}
                              />
                            </View>
                            <TouchableOpacity
                              style={styles.deleteSmallBtn}
                              onPress={() =>
                                setServiceCards((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                            >
                              <Ionicons
                                name="trash-outline"
                                size={15}
                                color={Colors.danger}
                              />
                            </TouchableOpacity>
                          </View>

                          <View style={styles.chipRow}>
                            {Platform.OS === 'web' && (
                              <TouchableOpacity
                                style={styles.editSmallBtn}
                                onPress={() =>
                                  triggerWebFilePicker((url, mediaType) => {
                                    setServiceCards((prev) =>
                                      prev.map((c, i) =>
                                        i === idx
                                          ? { ...c, mediaUrl: url, mediaType }
                                          : c
                                      )
                                    );
                                  })
                                }
                              >
                                <Ionicons
                                  name="cloud-upload-outline"
                                  size={14}
                                  color={Colors.forestDark}
                                />
                                <Text style={styles.editSmallText}>
                                  Upload Photo/Video
                                </Text>
                              </TouchableOpacity>
                            )}

                            {SERVICE_ACCENT_COLORS.map((col) => (
                              <TouchableOpacity
                                key={col.hex}
                                style={[
                                  styles.choiceChip,
                                  card.accentColor === col.hex && {
                                    backgroundColor: col.hex,
                                    borderColor: col.hex,
                                  },
                                ]}
                                onPress={() =>
                                  setServiceCards((prev) =>
                                    prev.map((c, i) =>
                                      i === idx ? { ...c, accentColor: col.hex } : c
                                    )
                                  )
                                }
                              >
                                <Text
                                  style={[
                                    styles.choiceChipText,
                                    card.accentColor === col.hex && {
                                      color: Colors.white,
                                    },
                                  ]}
                                >
                                  {col.label}
                                </Text>
                              </TouchableOpacity>
                            ))}

                            <TouchableOpacity
                              style={styles.choiceChip}
                              onPress={() =>
                                setServiceCards((prev) =>
                                  prev.map((c, i) =>
                                    i === idx
                                      ? {
                                          ...c,
                                          actionType:
                                            c.actionType === 'menu'
                                              ? 'catering'
                                              : 'menu',
                                        }
                                      : c
                                  )
                                )
                              }
                            >
                              <Text style={styles.choiceChipText}>
                                Opens: {card.actionType === 'menu' ? 'Menu' : 'Catering'}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>

                {/* CATERING ESTIMATOR & PERKS EDITOR */}
                <View style={styles.heroEditorBox}>
                  <View style={styles.sectionTopBar}>
                    <View>
                      <Text style={styles.heroEditorHeading}>
                        Catering Quote Estimator & Perks
                      </Text>
                      <Text style={styles.cardSub}>
                        Set your real per-guest Min & Max rates ({cur}), guest presets, and "Why Cater with Coonty" perks.
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.editSmallBtn}
                      onPress={() =>
                        setCateringPackages((prev) => [
                          ...prev,
                          {
                            id: `pkg-${Date.now()}`,
                            label: 'New Event Package',
                            rateMin: 25,
                            rateMax: 40,
                          },
                        ])
                      }
                    >
                      <Ionicons name="add" size={15} color={Colors.forestDark} />
                      <Text style={styles.editSmallText}>Add Package</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={{ gap: 10, marginTop: 12 }}>
                    {cateringPackages.map((pkg, idx) => (
                      <View key={pkg.id} style={styles.pillarRowCard}>
                        <View style={styles.pillarTopRow}>
                          <TextInput
                            value={pkg.label}
                            onChangeText={(txt) =>
                              setCateringPackages((prev) =>
                                prev.map((p, i) =>
                                  i === idx ? { ...p, label: txt } : p
                                )
                              )
                            }
                            placeholder="Package name"
                            style={[styles.input, { flex: 1.5, marginBottom: 0 }]}
                          />
                          <TextInput
                            value={String(pkg.rateMin)}
                            onChangeText={(txt) => {
                              const n = parseFloat(txt);
                              setCateringPackages((prev) =>
                                prev.map((p, i) =>
                                  i === idx
                                    ? { ...p, rateMin: isNaN(n) ? 0 : n }
                                    : p
                                )
                              );
                            }}
                            placeholder={`Min ${cur}/guest`}
                            keyboardType="decimal-pad"
                            style={[styles.input, { flex: 0.7, marginBottom: 0 }]}
                          />
                          <TextInput
                            value={String(pkg.rateMax)}
                            onChangeText={(txt) => {
                              const n = parseFloat(txt);
                              setCateringPackages((prev) =>
                                prev.map((p, i) =>
                                  i === idx
                                    ? { ...p, rateMax: isNaN(n) ? 0 : n }
                                    : p
                                )
                              );
                            }}
                            placeholder={`Max ${cur}/guest`}
                            keyboardType="decimal-pad"
                            style={[styles.input, { flex: 0.7, marginBottom: 0 }]}
                          />
                          <TouchableOpacity
                            style={styles.deleteSmallBtn}
                            onPress={() =>
                              setCateringPackages((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                          >
                            <Ionicons
                              name="trash-outline"
                              size={15}
                              color={Colors.danger}
                            />
                          </TouchableOpacity>
                        </View>
                        <Text style={styles.rateHelperText}>
                          Per-guest estimate: {cur}
                          {pkg.rateMin} – {cur}
                          {pkg.rateMax} / guest (30 guests = {cur}
                          {(pkg.rateMin * 30).toLocaleString()} – {cur}
                          {(pkg.rateMax * 30).toLocaleString()})
                        </Text>
                      </View>
                    ))}
                  </View>

                  <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>
                        Guest Count Presets (comma separated)
                      </Text>
                      <TextInput
                        value={guestPresetsStr}
                        onChangeText={setGuestPresetsStr}
                        placeholder="15, 30, 50, 100, 150"
                        style={styles.input}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Perks Card Heading</Text>
                      <TextInput
                        value={cateringPerksTitle}
                        onChangeText={setCateringPerksTitle}
                        placeholder="Why Cater with Coonty"
                        style={styles.input}
                      />
                    </View>
                  </View>

                  <Text style={styles.fieldLabel}>Instant Estimate Footnote</Text>
                  <TextInput
                    value={cateringEstimateNote}
                    onChangeText={setCateringEstimateNote}
                    style={styles.input}
                  />

                  <View style={[styles.sectionTopBar, { marginTop: 8 }]}>
                    <Text style={styles.fieldLabel}>Perks Bullet Points</Text>
                    <TouchableOpacity
                      style={styles.editSmallBtn}
                      onPress={() =>
                        setCateringPerks((prev) => [...prev, 'New Coonty catering perk'])
                      }
                    >
                      <Ionicons name="add" size={14} color={Colors.forestDark} />
                      <Text style={styles.editSmallText}>Add Perk</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={{ gap: 8, marginTop: 6 }}>
                    {cateringPerks.map((perk, idx) => (
                      <View key={`perk-${idx}`} style={styles.pillarTopRow}>
                        <TextInput
                          value={perk}
                          onChangeText={(txt) =>
                            setCateringPerks((prev) =>
                              prev.map((p, i) => (i === idx ? txt : p))
                            )
                          }
                          style={[styles.input, { flex: 1, marginBottom: 0 }]}
                        />
                        <TouchableOpacity
                          style={styles.deleteSmallBtn}
                          onPress={() =>
                            setCateringPerks((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                        >
                          <Ionicons
                            name="trash-outline"
                            size={15}
                            color={Colors.danger}
                          />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </View>

                {/* OUR MENU SHOWCASE EDITOR */}
                <View style={styles.heroEditorBox}>
                  <Text style={styles.heroEditorHeading}>
                    Our Menu Showcase (Home Page)
                  </Text>
                  <Text style={styles.cardSub}>
                    Edit the "A Flavor for Every Palate" copy, dietary badges, collage pill, and all 3 collage photos/videos.
                  </Text>

                  <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                    <View style={{ flex: 0.8 }}>
                      <Text style={styles.fieldLabel}>Eyebrow</Text>
                      <TextInput
                        value={menuEyebrow}
                        onChangeText={setMenuEyebrow}
                        style={styles.input}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Heading Line 1</Text>
                      <TextInput
                        value={menuTitleMain}
                        onChangeText={setMenuTitleMain}
                        style={styles.input}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Italic Green Highlight</Text>
                      <TextInput
                        value={menuTitleHighlight}
                        onChangeText={setMenuTitleHighlight}
                        style={styles.input}
                      />
                    </View>
                  </View>

                  <Text style={styles.fieldLabel}>Menu Description</Text>
                  <TextInput
                    value={menuSubtitle}
                    onChangeText={setMenuSubtitle}
                    style={[styles.input, styles.textArea]}
                    multiline
                  />

                  <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Button Label</Text>
                      <TextInput
                        value={menuBtnText}
                        onChangeText={setMenuBtnText}
                        style={styles.input}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.fieldLabel}>Collage Top Pill Text</Text>
                      <TextInput
                        value={menuCollageBadge}
                        onChangeText={setMenuCollageBadge}
                        placeholder="Fresh · Tasty · Delicious"
                        style={styles.input}
                      />
                    </View>
                  </View>

                  <Text style={styles.fieldLabel}>3 Collage Tiles (Photos or Autoplay Videos)</Text>
                  <View style={{ gap: 10, marginTop: 4 }}>
                    {menuCollageItems.map((tile, idx) => {
                      const defaultImg =
                        (tile.imagePreset && IMAGES[tile.imagePreset]) ||
                        IMAGES.individualMeals;
                      return (
                        <View key={tile.id} style={styles.pillarRowCard}>
                          <View style={styles.pillarTopRow}>
                            <MediaView
                              imageSource={
                                tile.mediaUrl && tile.mediaType !== 'video'
                                  ? { uri: tile.mediaUrl }
                                  : defaultImg
                              }
                              videoUrl={
                                tile.mediaType === 'video' ? tile.mediaUrl : undefined
                              }
                              mediaType={tile.mediaType || 'image'}
                              style={styles.serviceThumbSmall}
                              borderRadius={10}
                              showMuteToggle={false}
                            />
                            <View style={{ flex: 1, gap: 6 }}>
                              <TextInput
                                value={tile.caption}
                                onChangeText={(txt) =>
                                  setMenuCollageItems((prev) =>
                                    prev.map((t, i) =>
                                      i === idx ? { ...t, caption: txt } : t
                                    )
                                  )
                                }
                                placeholder="Tile caption (e.g., Individual Meals)"
                                style={[styles.input, { marginBottom: 0 }]}
                              />
                              <View style={styles.chipRow}>
                                {Platform.OS === 'web' && (
                                  <TouchableOpacity
                                    style={styles.editSmallBtn}
                                    onPress={() =>
                                      triggerWebFilePicker((url, mediaType) => {
                                        setMenuCollageItems((prev) =>
                                          prev.map((t, i) =>
                                            i === idx
                                              ? { ...t, mediaUrl: url, mediaType }
                                              : t
                                          )
                                        );
                                      })
                                    }
                                  >
                                    <Ionicons
                                      name="cloud-upload-outline"
                                      size={14}
                                      color={Colors.forestDark}
                                    />
                                    <Text style={styles.editSmallText}>
                                      Upload Photo/Video
                                    </Text>
                                  </TouchableOpacity>
                                )}
                                {(['individual', 'cakes', 'catering'] as const).map(
                                  (cat) => (
                                    <TouchableOpacity
                                      key={cat}
                                      style={[
                                        styles.choiceChip,
                                        tile.targetCategory === cat &&
                                          styles.choiceChipActive,
                                      ]}
                                      onPress={() =>
                                        setMenuCollageItems((prev) =>
                                          prev.map((t, i) =>
                                            i === idx
                                              ? { ...t, targetCategory: cat }
                                              : t
                                          )
                                        )
                                      }
                                    >
                                      <Text
                                        style={[
                                          styles.choiceChipText,
                                          tile.targetCategory === cat &&
                                            styles.choiceChipTextActive,
                                        ]}
                                      >
                                        {cat}
                                      </Text>
                                    </TouchableOpacity>
                                  )
                                )}
                              </View>
                            </View>
                          </View>
                        </View>
                      );
                    })}
                  </View>

                  <View style={[styles.sectionTopBar, { marginTop: 12 }]}>
                    <Text style={styles.fieldLabel}>Dietary Badges (Bottom Row)</Text>
                    {menuDietaryItems.length < 6 && (
                      <TouchableOpacity
                        style={styles.editSmallBtn}
                        onPress={() =>
                          setMenuDietaryItems((prev) => [
                            ...prev,
                            {
                              id: `diet-${Date.now()}`,
                              label: 'New Option',
                              icon: 'leaf-outline',
                            },
                          ])
                        }
                      >
                        <Ionicons name="add" size={14} color={Colors.forestDark} />
                        <Text style={styles.editSmallText}>Add Badge</Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={{ gap: 8, marginTop: 6 }}>
                    {menuDietaryItems.map((diet, idx) => (
                      <View key={diet.id} style={styles.pillarRowCard}>
                        <View style={styles.pillarTopRow}>
                          <TextInput
                            value={diet.label}
                            onChangeText={(txt) =>
                              setMenuDietaryItems((prev) =>
                                prev.map((d, i) =>
                                  i === idx ? { ...d, label: txt } : d
                                )
                              )
                            }
                            style={[styles.input, { flex: 1, marginBottom: 0 }]}
                          />
                          <TouchableOpacity
                            style={styles.deleteSmallBtn}
                            onPress={() =>
                              setMenuDietaryItems((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                          >
                            <Ionicons
                              name="trash-outline"
                              size={15}
                              color={Colors.danger}
                            />
                          </TouchableOpacity>
                        </View>
                        <View style={styles.iconPickerRow}>
                          {PILLAR_ICONS.map((ic) => {
                            const selected = diet.icon === ic;
                            return (
                              <TouchableOpacity
                                key={ic}
                                style={[
                                  styles.iconChoice,
                                  selected && styles.iconChoiceActive,
                                ]}
                                onPress={() =>
                                  setMenuDietaryItems((prev) =>
                                    prev.map((d, i) =>
                                      i === idx ? { ...d, icon: ic } : d
                                    )
                                  )
                                }
                              >
                                <Ionicons
                                  name={ic}
                                  size={16}
                                  color={selected ? Colors.white : Colors.forestDark}
                                />
                              </TouchableOpacity>
                            );
                          })}
                        </View>
                      </View>
                    ))}
                  </View>
                </View>

                <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>Kitchen Hours</Text>
                    <TextInput
                      value={kitchenHours}
                      onChangeText={setKitchenHours}
                      style={styles.input}
                    />
                  </View>
                  <View style={{ flex: 0.6 }}>
                    <Text style={styles.fieldLabel}>Delivery Fee ({cur})</Text>
                    <TextInput
                      value={deliveryFeeStr}
                      onChangeText={setDeliveryFeeStr}
                      keyboardType="decimal-pad"
                      style={styles.input}
                    />
                  </View>
                </View>

                <View style={styles.settingsActions}>
                  <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={handleSaveSettings}
                  >
                    <Ionicons name="save-outline" size={16} color={Colors.white} />
                    <Text style={styles.primaryBtnText}>Save Website Changes</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => {
                      resetSiteDefaults();
                      setSavedNotice(true);
                      setTimeout(() => setSavedNotice(false), 2200);
                    }}
                  >
                    <Text style={styles.secondaryBtnText}>Reset Defaults</Text>
                  </TouchableOpacity>

                  {savedNotice && <Text style={styles.savedBadge}>Saved live!</Text>}
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* ADD / EDIT SPECIAL MODAL (Supports Photo & Video Uploads!) */}
      <Modal
        visible={specialModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSpecialModalOpen(false)}
      >
        <Pressable
          style={[styles.modalBackdrop, isDesktop && styles.modalBackdropDesktop]}
          onPress={() => setSpecialModalOpen(false)}
        >
          <Pressable
            style={[styles.modalSheet, isDesktop && styles.modalSheetDesktop]}
            onPress={(e) => e.stopPropagation()}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingSpecialId ? 'Edit Special Offer' : 'Create New Special'}
                </Text>
                <TouchableOpacity onPress={() => setSpecialModalOpen(false)}>
                  <Ionicons name="close" size={22} color={Colors.forestDark} />
                </TouchableOpacity>
              </View>

              <Text style={styles.fieldLabel}>Special Title *</Text>
              <TextInput
                value={spcTitle}
                onChangeText={setSpcTitle}
                placeholder="e.g., Sunday Roast & Cake Family Deal"
                placeholderTextColor={Colors.textMuted}
                style={styles.input}
              />

              <Text style={styles.fieldLabel}>Promo Badge Text</Text>
              <TextInput
                value={spcBadge}
                onChangeText={setSpcBadge}
                placeholder="e.g., 20% OFF · THIS WEEKEND"
                placeholderTextColor={Colors.textMuted}
                style={styles.input}
              />

              <View style={styles.inputRowDesktop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Special Price ({cur}) *</Text>
                  <TextInput
                    value={spcPromoPrice}
                    onChangeText={setSpcPromoPrice}
                    placeholder="45.00"
                    keyboardType="decimal-pad"
                    style={styles.input}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Original Price ({cur})</Text>
                  <TextInput
                    value={spcOrigPrice}
                    onChangeText={setSpcOrigPrice}
                    placeholder="60.00 (optional)"
                    keyboardType="decimal-pad"
                    style={styles.input}
                  />
                </View>
              </View>

              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                value={spcDesc}
                onChangeText={setSpcDesc}
                placeholder="What is included in this special?"
                placeholderTextColor={Colors.textMuted}
                style={[styles.input, styles.textArea]}
                multiline
              />

              <Text style={styles.fieldLabel}>Photo or Video Showcase</Text>
              {Platform.OS === 'web' && (
                <TouchableOpacity
                  style={styles.uploadBtn}
                  onPress={() =>
                    triggerWebFilePicker((url, mediaType) => {
                      setSpcMediaUrl(url);
                      setSpcMediaType(mediaType);
                    })
                  }
                >
                  <Ionicons name="cloud-upload-outline" size={18} color={Colors.forestGreen} />
                  <Text style={styles.uploadBtnText}>
                    {uploadingMedia
                      ? 'Uploading...'
                      : 'Upload Photo or Video (.jpg, .png, .mp4, .mov)'}
                  </Text>
                </TouchableOpacity>
              )}

              <TextInput
                value={spcMediaUrl}
                onChangeText={(txt) => {
                  setSpcMediaUrl(txt);
                  if (/\.(mp4|webm|mov)(\?|$)/i.test(txt)) {
                    setSpcMediaType('video');
                  }
                }}
                placeholder="Or paste Image / Video URL (https://...)"
                placeholderTextColor={Colors.textMuted}
                style={styles.input}
              />

              <View style={styles.chipRow}>
                <TouchableOpacity
                  style={[
                    styles.choiceChip,
                    spcMediaType === 'image' && styles.choiceChipActive,
                  ]}
                  onPress={() => setSpcMediaType('image')}
                >
                  <Text
                    style={[
                      styles.choiceChipText,
                      spcMediaType === 'image' && styles.choiceChipTextActive,
                    ]}
                  >
                    Display as Photo
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.choiceChip,
                    spcMediaType === 'video' && styles.choiceChipActive,
                  ]}
                  onPress={() => setSpcMediaType('video')}
                >
                  <Text
                    style={[
                      styles.choiceChipText,
                      spcMediaType === 'video' && styles.choiceChipTextActive,
                    ]}
                  >
                    Display as Video
                  </Text>
                </TouchableOpacity>
              </View>

              {spcError ? <Text style={styles.errorText}>{spcError}</Text> : null}

              <TouchableOpacity
                style={[styles.primaryBtn, { justifyContent: 'center', marginTop: 12 }]}
                onPress={saveSpecial}
              >
                <Text style={styles.primaryBtnText}>
                  {editingSpecialId ? 'Save Special' : 'Publish Special Live'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* ADD / EDIT MENU ITEM MODAL (Supports Photo & Video Uploads!) */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setModalOpen(false)}
      >
        <Pressable
          style={[styles.modalBackdrop, isDesktop && styles.modalBackdropDesktop]}
          onPress={() => setModalOpen(false)}
        >
          <Pressable
            style={[styles.modalSheet, isDesktop && styles.modalSheetDesktop]}
            onPress={(e) => e.stopPropagation()}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingId ? 'Edit Menu Item' : 'Add New Menu Item'}
                </Text>
                <TouchableOpacity onPress={() => setModalOpen(false)}>
                  <Ionicons name="close" size={22} color={Colors.forestDark} />
                </TouchableOpacity>
              </View>

              <Text style={styles.fieldLabel}>Item Name *</Text>
              <TextInput
                value={formName}
                onChangeText={setFormName}
                placeholder="e.g., Red Velvet Celebration Cake"
                placeholderTextColor={Colors.textMuted}
                style={styles.input}
              />

              <Text style={styles.fieldLabel}>Category</Text>
              <View style={styles.chipRow}>
                {(
                  [
                    { key: 'individual', label: 'Individual Meal' },
                    { key: 'cakes', label: 'Cakes & Desserts' },
                    { key: 'catering', label: 'Catering Pack' },
                  ] as const
                ).map((c) => (
                  <TouchableOpacity
                    key={c.key}
                    style={[
                      styles.choiceChip,
                      formCategory === c.key && styles.choiceChipActive,
                    ]}
                    onPress={() => setFormCategory(c.key)}
                  >
                    <Text
                      style={[
                        styles.choiceChipText,
                        formCategory === c.key && styles.choiceChipTextActive,
                      ]}
                    >
                      {c.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.inputRowDesktop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Price ({cur}) *</Text>
                  <TextInput
                    value={formPrice}
                    onChangeText={setFormPrice}
                    placeholder="24.00"
                    keyboardType="decimal-pad"
                    placeholderTextColor={Colors.textMuted}
                    style={styles.input}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Unit</Text>
                  <TextInput
                    value={formUnit}
                    onChangeText={setFormUnit}
                    placeholder="per meal / 8-inch cake"
                    placeholderTextColor={Colors.textMuted}
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.inputRowDesktop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Servings</Text>
                  <TextInput
                    value={formServings}
                    onChangeText={setFormServings}
                    placeholder="1 Person / 12 Slices"
                    placeholderTextColor={Colors.textMuted}
                    style={styles.input}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Prep Time</Text>
                  <TextInput
                    value={formPrepTime}
                    onChangeText={setFormPrepTime}
                    placeholder="30 min / 24 hrs"
                    placeholderTextColor={Colors.textMuted}
                    style={styles.input}
                  />
                </View>
              </View>

              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                value={formDesc}
                onChangeText={setFormDesc}
                placeholder="Describe ingredients, flavors, and presentation..."
                placeholderTextColor={Colors.textMuted}
                style={[styles.input, styles.textArea]}
                multiline
              />

              <Text style={styles.fieldLabel}>Upload Photo or Short Video</Text>
              {Platform.OS === 'web' && (
                <TouchableOpacity
                  style={styles.uploadBtn}
                  onPress={() =>
                    triggerWebFilePicker((url, mediaType) => {
                      if (mediaType === 'video') {
                        setFormVideoUrl(url);
                      } else {
                        setFormImageUrl(url);
                      }
                    })
                  }
                >
                  <Ionicons name="cloud-upload-outline" size={18} color={Colors.forestGreen} />
                  <Text style={styles.uploadBtnText}>
                    {uploadingMedia
                      ? 'Uploading...'
                      : 'Upload Dish Photo or Video (.jpg, .png, .mp4)'}
                  </Text>
                </TouchableOpacity>
              )}

              <View style={styles.chipRow}>
                {IMAGE_PRESETS.map((preset) => (
                  <TouchableOpacity
                    key={preset.key}
                    style={[
                      styles.choiceChip,
                      formImagePreset === preset.key && styles.choiceChipActive,
                    ]}
                    onPress={() => setFormImagePreset(preset.key)}
                  >
                    <Text
                      style={[
                        styles.choiceChipText,
                        formImagePreset === preset.key && styles.choiceChipTextActive,
                      ]}
                    >
                      {preset.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                value={formImageUrl}
                onChangeText={setFormImageUrl}
                placeholder="Image URL (optional)"
                placeholderTextColor={Colors.textMuted}
                style={styles.input}
              />
              <TextInput
                value={formVideoUrl}
                onChangeText={setFormVideoUrl}
                placeholder="Video URL (.mp4 / .webm — optional)"
                placeholderTextColor={Colors.textMuted}
                style={styles.input}
              />

              <Text style={styles.fieldLabel}>Dietary Tags</Text>
              <View style={styles.chipRow}>
                {DIETARY_HIGHLIGHTS.map((d) => {
                  const active = formDietary.includes(d.tag);
                  return (
                    <TouchableOpacity
                      key={d.id}
                      style={[styles.choiceChip, active && styles.choiceChipActive]}
                      onPress={() => toggleFormDietary(d.tag)}
                    >
                      <Text
                        style={[
                          styles.choiceChipText,
                          active && styles.choiceChipTextActive,
                        ]}
                      >
                        {d.tag}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
                <TouchableOpacity
                  style={[styles.choiceChip, formPopular && styles.popularToggleActive]}
                  onPress={() => setFormPopular((p) => !p)}
                >
                  <Text
                    style={[
                      styles.choiceChipText,
                      formPopular && { color: Colors.white },
                    ]}
                  >
                    ★ Mark Popular
                  </Text>
                </TouchableOpacity>
              </View>

              {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

              <TouchableOpacity
                style={[styles.primaryBtn, { justifyContent: 'center', marginTop: 8 }]}
                onPress={saveMenuItem}
              >
                <Text style={styles.primaryBtnText}>
                  {editingId ? 'Save Item Changes' : 'Add to Live Menu'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.bgCream,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 48,
  },
  lockScreen: {
    flex: 1,
    backgroundColor: Colors.bgSage,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  lockCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Colors.white,
    borderRadius: 26,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.sageBorder,
    ...Shadows.card,
  },
  lockIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.badgeSage,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  lockTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 24,
    color: Colors.forestDark,
    marginBottom: 8,
  },
  lockSubtitle: {
    fontFamily: Fonts.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  pinInput: {
    width: '100%',
    backgroundColor: Colors.bgInput,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontFamily: Fonts.sansSemiBold,
    fontSize: 15,
    textAlign: 'center',
    color: Colors.forestDark,
    marginBottom: 12,
  },
  unlockBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.oliveGreen,
    paddingVertical: 14,
    borderRadius: 24,
    marginTop: 4,
  },
  unlockBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 14.5,
    color: Colors.white,
  },
  pinHint: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 14,
  },
  headerBand: {
    width: '100%',
    backgroundColor: Colors.bgSage,
    borderBottomWidth: 1,
    borderBottomColor: Colors.sageBorder,
    alignItems: 'center',
  },
  bodyOuter: {
    width: '100%',
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 1180,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  containerDesktop: {
    paddingHorizontal: 36,
    paddingVertical: 26,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  eyebrow: {
    fontFamily: Fonts.sansBold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: Colors.terracotta,
    marginBottom: 4,
  },
  title: {
    fontFamily: Fonts.serifBold,
    fontSize: 26,
    color: Colors.forestDark,
  },
  titleDesktop: {
    fontSize: 34,
  },
  serifItalicGreen: {
    fontFamily: Fonts.serifItalic,
    color: Colors.forestGreen,
    fontStyle: 'italic',
  },
  headerBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  previewSiteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.sageBorder,
  },
  previewSiteText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12.5,
    color: Colors.forestDark,
  },
  lockOutBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.sageBorder,
  },
  subTabsRow: {
    gap: 8,
    paddingTop: 4,
  },
  subTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.sageBorder,
  },
  subTabActive: {
    backgroundColor: Colors.forestDark,
    borderColor: Colors.forestDark,
  },
  subTabText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.forestDark,
  },
  subTabTextActive: {
    color: Colors.white,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 14,
  },
  kpiCard: {
    width: '47.5%',
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.soft,
  },
  kpiCardDesktop: {
    width: '23.5%',
  },
  kpiLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 10.5,
    letterSpacing: 1,
    color: Colors.terracotta,
    marginBottom: 6,
  },
  kpiValue: {
    fontFamily: Fonts.serifBold,
    fontSize: 30,
    color: Colors.forestDark,
    marginBottom: 4,
  },
  kpiSub: {
    fontFamily: Fonts.sansRegular,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  quickActionsCard: {
    backgroundColor: Colors.white,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 14,
    ...Shadows.card,
  },
  cardHeading: {
    fontFamily: Fonts.serifBold,
    fontSize: 20,
    color: Colors.forestDark,
  },
  cardSub: {
    fontFamily: Fonts.sansRegular,
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  quickActionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: Colors.oliveGreen,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
  },
  primaryBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13.5,
    color: Colors.white,
  },
  secondaryBtn: {
    backgroundColor: Colors.bgSage,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
  },
  secondaryBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13.5,
    color: Colors.forestDark,
  },
  sectionTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  menuAdminGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 14,
  },
  adminMenuCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.soft,
  },
  adminMenuCardDesktop: {
    width: '48.8%',
  },
  soldOutCard: {
    opacity: 0.72,
  },
  adminMenuImg: {
    width: 104,
    height: '100%',
    minHeight: 122,
  },
  adminMenuBody: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  adminMenuTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 4,
  },
  catLabel: {
    flex: 1,
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    letterSpacing: 0.7,
    color: Colors.terracotta,
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusInStock: {
    backgroundColor: Colors.badgeSage,
  },
  statusSoldOut: {
    backgroundColor: '#FCE6E2',
  },
  statusPillText: {
    fontFamily: Fonts.sansBold,
    fontSize: 10.5,
  },
  adminItemName: {
    fontFamily: Fonts.serifBold,
    fontSize: 16,
    color: Colors.forestDark,
  },
  adminItemPrice: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.forestGreen,
    marginBottom: 8,
  },
  adminItemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  editSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.bgSage,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
  },
  editSmallText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: Colors.forestDark,
  },
  deleteSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FDF0EE',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
  },
  deleteSmallText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: Colors.danger,
  },
  twoColSplit: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
  },
  emptyAdminCard: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  emptyAdminText: {
    fontFamily: Fonts.sansRegular,
    fontSize: 13,
    lineHeight: 20,
    color: Colors.textSecondary,
  },
  recordCard: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 6,
    ...Shadows.soft,
  },
  recordTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  recordTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 16,
    color: Colors.forestDark,
  },
  recordAmount: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.forestGreen,
  },
  recordMeta: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.terracotta,
  },
  recordItems: {
    fontFamily: Fonts.sansRegular,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  statusChipActive: {
    backgroundColor: Colors.forestDark,
    borderColor: Colors.forestDark,
  },
  statusChipText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 11,
    color: Colors.textSecondary,
  },
  statusChipTextActive: {
    color: Colors.white,
  },
  replyRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  waReplyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#25D366',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
  },
  emailReplyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.forestDark,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
  },
  replyBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 11.5,
    color: Colors.white,
  },
  settingsCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.card,
  },
  heroEditorBox: {
    marginTop: 16,
    marginBottom: 10,
    backgroundColor: Colors.bgCream,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.sageBorder,
  },
  heroEditorHeading: {
    fontFamily: Fonts.serifBold,
    fontSize: 17,
    color: Colors.forestDark,
  },
  heroMediaEditorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    marginTop: 12,
  },
  heroPreviewThumb: {
    width: 170,
    height: 124,
  },
  pillarRowCard: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 8,
  },
  pillarTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconPickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  iconChoice: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.bgSage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconChoiceActive: {
    backgroundColor: Colors.forestDark,
  },
  serviceThumbSmall: {
    width: 68,
    height: 68,
  },
  rateHelperText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11.5,
    color: Colors.forestGreen,
  },
  fieldLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 12.5,
    color: Colors.forestDark,
    marginBottom: 6,
    marginTop: 10,
  },
  inputRowDesktop: {
    flexDirection: 'row',
    gap: 12,
  },
  input: {
    backgroundColor: Colors.bgInput,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: Fonts.sansRegular,
    fontSize: 13.5,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  textArea: {
    minHeight: 74,
    textAlignVertical: 'top',
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.bgSage,
    borderWidth: 1.2,
    borderStyle: 'dashed',
    borderColor: Colors.forestGreen,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  uploadBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12.5,
    color: Colors.forestDark,
  },
  settingsActions: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 16,
  },
  savedBadge: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.oliveGreen,
  },
  errorText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.danger,
    marginBottom: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(22, 54, 35, 0.52)',
    justifyContent: 'flex-end',
  },
  modalBackdropDesktop: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalSheet: {
    backgroundColor: Colors.bgCream,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 22,
    maxHeight: '90%',
  },
  modalSheetDesktop: {
    width: '100%',
    maxWidth: 580,
    borderRadius: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  modalTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 22,
    color: Colors.forestDark,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  choiceChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  choiceChipActive: {
    backgroundColor: Colors.forestDark,
    borderColor: Colors.forestDark,
  },
  popularToggleActive: {
    backgroundColor: Colors.terracotta,
    borderColor: Colors.terracotta,
  },
  choiceChipText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  choiceChipTextActive: {
    color: Colors.white,
  },
});
