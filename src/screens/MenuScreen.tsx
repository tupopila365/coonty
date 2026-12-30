import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  Modal,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Shadows } from '../theme';
import { DIETARY_HIGHLIGHTS } from '../data/coontyData';
import {
  DietaryTag,
  MenuCategory,
  MenuItem,
  useApp,
} from '../context/AppContext';
import { MediaView } from '../components/MediaView';

const CATEGORY_TABS: { key: MenuCategory; label: string }[] = [
  { key: 'all', label: 'All Menu' },
  { key: 'individual', label: 'Individual Meals' },
  { key: 'cakes', label: 'Cakes & Desserts' },
  { key: 'catering', label: 'Catering Packs' },
];

export const MenuScreen: React.FC = () => {
  const {
    selectedMenuCategory,
    setSelectedMenuCategory,
    menuItems,
    addToCart,
    setActiveTab,
    cartCount,
    siteContent,
  } = useApp();
  const cur = siteContent.currencySymbol;

  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDietary, setSelectedDietary] = useState<DietaryTag | null>(null);
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [modalQty, setModalQty] = useState(1);
  const [modalNotes, setModalNotes] = useState('');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      if (item.available === false) {
        return false;
      }
      if (selectedMenuCategory !== 'all' && item.category !== selectedMenuCategory) {
        return false;
      }
      if (selectedDietary && !item.dietary.includes(selectedDietary)) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [menuItems, selectedMenuCategory, selectedDietary, searchQuery]);

  const handleQuickAdd = (item: MenuItem) => {
    addToCart(item, 1);
    setJustAddedId(item.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === item.id ? null : curr));
    }, 1100);
  };

  const openDetail = (item: MenuItem) => {
    setActiveItem(item);
    setModalQty(1);
    setModalNotes('');
  };

  const confirmModalAdd = () => {
    if (!activeItem) return;
    addToCart(activeItem, modalQty, modalNotes);
    setActiveItem(null);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Full-bleed Sage Header Band */}
        <View style={styles.headerBand}>
          <View style={[styles.container, isDesktop && styles.containerDesktop]}>
            <View style={isDesktop ? styles.headerDesktopRow : undefined}>
              <View style={{ flex: 1 }}>
                <Text style={styles.eyebrow}>COONTY KITCHEN</Text>
                <Text style={[styles.title, isDesktop && styles.titleDesktop]}>
                  A Flavor for{' '}
                  <Text style={styles.serifItalicGreen}>Every Palate</Text>
                </Text>
                <Text style={styles.subtitle}>
                  Order chef-crafted individual meals, artisanal cakes & desserts, or
                  curated catering spreads.
                </Text>
              </View>

              <View style={[styles.searchWrap, isDesktop && styles.searchWrapDesktop]}>
                <Ionicons name="search-outline" size={18} color={Colors.textMuted} />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search meals, cakes, tartlets, catering..."
                  placeholderTextColor={Colors.textMuted}
                  style={styles.searchInput}
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery('')}>
                    <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Centered Main Body */}
        <View style={styles.bodyOuter}>
          <View style={[styles.container, isDesktop && styles.containerDesktop]}>
            {/* Filter Controls */}
            <View style={isDesktop ? styles.filtersDesktopRow : undefined}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryScroll}
              >
                {CATEGORY_TABS.map((cat) => {
                  const active = selectedMenuCategory === cat.key;
                  return (
                    <TouchableOpacity
                      key={cat.key}
                      style={[styles.catPill, active && styles.catPillActive]}
                      activeOpacity={0.85}
                      onPress={() => setSelectedMenuCategory(cat.key)}
                    >
                      <Text
                        style={[
                          styles.catPillText,
                          active && styles.catPillTextActive,
                        ]}
                      >
                        {cat.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.dietaryScroll}
              >
                {DIETARY_HIGHLIGHTS.map((diet) => {
                  const active = selectedDietary === diet.tag;
                  return (
                    <TouchableOpacity
                      key={diet.id}
                      style={[styles.dietChip, active && styles.dietChipActive]}
                      activeOpacity={0.8}
                      onPress={() => setSelectedDietary(active ? null : diet.tag)}
                    >
                      <Ionicons
                        name={diet.icon}
                        size={14}
                        color={active ? Colors.white : Colors.forestGreen}
                      />
                      <Text
                        style={[
                          styles.dietChipText,
                          active && styles.dietChipTextActive,
                        ]}
                      >
                        {diet.tag}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* Menu Grid */}
            <View style={[styles.listWrap, isDesktop && styles.listWrapDesktop]}>
              {filteredItems.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Ionicons name="restaurant-outline" size={32} color={Colors.textMuted} />
                  <Text style={styles.emptyTitle}>No dishes match your filter</Text>
                  <TouchableOpacity
                    style={styles.resetBtn}
                    onPress={() => {
                      setSelectedMenuCategory('all');
                      setSelectedDietary(null);
                      setSearchQuery('');
                    }}
                  >
                    <Text style={styles.resetBtnText}>Reset Filters</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                filteredItems.map((item) => {
                  const added = justAddedId === item.id;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.menuCard, isDesktop && styles.menuCardDesktop]}
                      activeOpacity={0.9}
                      onPress={() => openDetail(item)}
                    >
                      <MediaView
                        imageSource={item.image}
                        videoUrl={item.videoUrl}
                        mediaType={item.videoUrl ? 'video' : 'image'}
                        style={[styles.cardImage, isDesktop && styles.cardImageDesktop]}
                      />
                      <View style={styles.cardBody}>
                        <View style={styles.cardTopRow}>
                          <Text style={styles.categoryTag}>
                            {item.category === 'individual'
                              ? 'INDIVIDUAL ORDER'
                              : item.category === 'cakes'
                              ? 'CAKES & DESSERTS'
                              : 'CATERING PACK'}
                          </Text>
                          {item.popular && (
                            <View style={styles.popularPill}>
                              <Text style={styles.popularText}>Popular</Text>
                            </View>
                          )}
                        </View>

                        <Text style={styles.itemName}>{item.name}</Text>
                        <Text style={styles.itemDesc} numberOfLines={2}>
                          {item.description}
                        </Text>

                        <View style={styles.metaRow}>
                          <Text style={styles.metaText}>
                            {item.servings} · {item.prepTime}
                          </Text>
                        </View>

                        <View style={styles.cardFooter}>
                          <View>
                            <Text style={styles.priceText}>
                              {cur}
                              {item.price.toFixed(2)}
                            </Text>
                            <Text style={styles.unitText}>{item.unit}</Text>
                          </View>

                          <TouchableOpacity
                            style={[styles.addBtn, added && styles.addBtnAdded]}
                            activeOpacity={0.85}
                            onPress={(e) => {
                              e.stopPropagation?.();
                              handleQuickAdd(item);
                            }}
                          >
                            <Ionicons
                              name={added ? 'checkmark' : 'add'}
                              size={16}
                              color={Colors.white}
                            />
                            <Text style={styles.addBtnText}>
                              {added ? 'Added' : 'Add'}
                            </Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Floating View Order bar when cart has items */}
      {cartCount > 0 && (
        <View style={styles.floatingBarWrap}>
          <TouchableOpacity
            style={styles.floatingBar}
            activeOpacity={0.9}
            onPress={() => setActiveTab('cart')}
          >
            <View style={styles.floatingCountPill}>
              <Text style={styles.floatingCountText}>{cartCount}</Text>
            </View>
            <Text style={styles.floatingBarText}>View Your Coonty Order</Text>
            <Ionicons name="arrow-forward" size={18} color={Colors.white} />
          </TouchableOpacity>
        </View>
      )}

      {/* Item Detail & Customization Modal (Centered Dialog on Laptop, Sheet on Phone) */}
      <Modal
        visible={!!activeItem}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveItem(null)}
      >
        <Pressable
          style={[
            styles.modalBackdrop,
            isDesktop && styles.modalBackdropDesktop,
          ]}
          onPress={() => setActiveItem(null)}
        >
          <Pressable
            style={[styles.modalSheet, isDesktop && styles.modalSheetDesktop]}
            onPress={(e) => e.stopPropagation()}
          >
            {activeItem && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalImgWrap}>
                  <MediaView
                    imageSource={activeItem.image}
                    videoUrl={activeItem.videoUrl}
                    mediaType={activeItem.videoUrl ? 'video' : 'image'}
                    style={styles.modalImage}
                  />
                  <TouchableOpacity
                    style={styles.closeModalBtn}
                    onPress={() => setActiveItem(null)}
                  >
                    <Ionicons name="close" size={20} color={Colors.forestDark} />
                  </TouchableOpacity>
                </View>

                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>{activeItem.name}</Text>
                  <Text style={styles.modalPrice}>
                    {cur}
                    {activeItem.price.toFixed(2)}{' '}
                    <Text style={styles.modalUnit}>({activeItem.unit})</Text>
                  </Text>

                  <View style={styles.tagWrap}>
                    {activeItem.dietary.map((tag) => (
                      <View key={tag} style={styles.dietTagBadge}>
                        <Text style={styles.dietTagText}>{tag}</Text>
                      </View>
                    ))}
                    <View style={styles.dietTagBadge}>
                      <Text style={styles.dietTagText}>{activeItem.servings}</Text>
                    </View>
                  </View>

                  <Text style={styles.modalDesc}>{activeItem.description}</Text>

                  <Text style={styles.inputLabel}>
                    Special Instructions / Cake Message (Optional)
                  </Text>
                  <TextInput
                    value={modalNotes}
                    onChangeText={setModalNotes}
                    placeholder={
                      activeItem.customizableHint ||
                      'Add allergies, cake inscription, or preferences...'
                    }
                    placeholderTextColor={Colors.textMuted}
                    style={styles.notesInput}
                    multiline
                  />

                  <View style={styles.modalActionRow}>
                    <View style={styles.stepper}>
                      <TouchableOpacity
                        style={styles.stepBtn}
                        onPress={() => setModalQty((q) => Math.max(1, q - 1))}
                      >
                        <Ionicons name="remove" size={18} color={Colors.forestDark} />
                      </TouchableOpacity>
                      <Text style={styles.stepValue}>{modalQty}</Text>
                      <TouchableOpacity
                        style={styles.stepBtn}
                        onPress={() => setModalQty((q) => q + 1)}
                      >
                        <Ionicons name="add" size={18} color={Colors.forestDark} />
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      style={styles.modalAddBtn}
                      activeOpacity={0.85}
                      onPress={confirmModalAdd}
                    >
                      <Text style={styles.modalAddBtnText}>
                        Add · {cur}
                        {(activeItem.price * modalQty).toFixed(2)}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            )}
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
    paddingBottom: 96,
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
    paddingVertical: 28,
  },
  headerDesktopRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 32,
  },
  eyebrow: {
    fontFamily: Fonts.sansBold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: Colors.terracotta,
    marginBottom: 6,
  },
  title: {
    fontFamily: Fonts.serifBold,
    fontSize: 28,
    color: Colors.forestDark,
    marginBottom: 6,
  },
  titleDesktop: {
    fontSize: 38,
  },
  serifItalicGreen: {
    fontFamily: Fonts.serifItalic,
    color: Colors.forestGreen,
    fontStyle: 'italic',
  },
  subtitle: {
    fontFamily: Fonts.sansRegular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textSecondary,
    marginBottom: 14,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.sageBorder,
  },
  searchWrapDesktop: {
    width: 360,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.sansRegular,
    fontSize: 14,
    color: Colors.textPrimary,
    padding: 0,
  },
  filtersDesktopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 18,
  },
  categoryScroll: {
    paddingVertical: 6,
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 22,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  catPillActive: {
    backgroundColor: Colors.forestDark,
    borderColor: Colors.forestDark,
  },
  catPillText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  catPillTextActive: {
    color: Colors.white,
  },
  dietaryScroll: {
    paddingVertical: 6,
    gap: 8,
  },
  dietChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: Colors.bgSage,
    borderWidth: 1,
    borderColor: Colors.sageBorder,
  },
  dietChipActive: {
    backgroundColor: Colors.oliveGreen,
    borderColor: Colors.oliveGreen,
  },
  dietChipText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.forestDark,
  },
  dietChipTextActive: {
    color: Colors.white,
  },
  listWrap: {
    paddingTop: 12,
    gap: 14,
  },
  listWrapDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 18,
  },
  menuCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.card,
  },
  menuCardDesktop: {
    width: '48.8%',
  },
  cardImage: {
    width: 112,
    height: '100%',
    minHeight: 150,
  },
  cardImageDesktop: {
    width: 168,
    minHeight: 184,
  },
  cardBody: {
    flex: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  categoryTag: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    letterSpacing: 0.7,
    color: Colors.terracotta,
  },
  popularPill: {
    backgroundColor: Colors.badgeWarm,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  popularText: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    color: Colors.terracotta,
  },
  itemName: {
    fontFamily: Fonts.serifBold,
    fontSize: 17,
    color: Colors.forestDark,
    marginBottom: 4,
  },
  itemDesc: {
    fontFamily: Fonts.sansRegular,
    fontSize: 12.5,
    lineHeight: 18,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  metaRow: {
    marginBottom: 8,
  },
  metaText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    color: Colors.textMuted,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceText: {
    fontFamily: Fonts.sansBold,
    fontSize: 17,
    color: Colors.forestDark,
  },
  unitText: {
    fontFamily: Fonts.sansRegular,
    fontSize: 11,
    color: Colors.textMuted,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.oliveGreen,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 18,
  },
  addBtnAdded: {
    backgroundColor: Colors.forestDark,
  },
  addBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: Colors.white,
  },
  emptyBox: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 48,
    gap: 10,
  },
  emptyTitle: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 15,
    color: Colors.textSecondary,
  },
  resetBtn: {
    backgroundColor: Colors.oliveGreen,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  resetBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.white,
  },
  floatingBarWrap: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 18,
    alignItems: 'center',
  },
  floatingBar: {
    width: '100%',
    maxWidth: 420,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.forestDark,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 28,
    ...Shadows.card,
  },
  floatingCountPill: {
    backgroundColor: Colors.amberGold,
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  floatingCountText: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    color: Colors.forestDark,
  },
  floatingBarText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 14,
    color: Colors.white,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(22, 54, 35, 0.5)',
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
    maxHeight: '86%',
    overflow: 'hidden',
  },
  modalSheetDesktop: {
    width: '100%',
    maxWidth: 540,
    borderRadius: 28,
    maxHeight: '88%',
  },
  modalImgWrap: {
    position: 'relative',
  },
  modalImage: {
    width: '100%',
    height: 220,
  },
  closeModalBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalContent: {
    padding: 22,
  },
  modalTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 23,
    color: Colors.forestDark,
    marginBottom: 4,
  },
  modalPrice: {
    fontFamily: Fonts.sansBold,
    fontSize: 18,
    color: Colors.forestGreen,
    marginBottom: 12,
  },
  modalUnit: {
    fontFamily: Fonts.sansRegular,
    fontSize: 13,
    color: Colors.textMuted,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  dietTagBadge: {
    backgroundColor: Colors.bgSage,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  dietTagText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    color: Colors.forestDark,
  },
  modalDesc: {
    fontFamily: Fonts.sansRegular,
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textSecondary,
    marginBottom: 18,
  },
  inputLabel: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.forestDark,
    marginBottom: 8,
  },
  notesInput: {
    backgroundColor: Colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: 12,
    minHeight: 72,
    fontFamily: Fonts.sansRegular,
    fontSize: 13,
    color: Colors.textPrimary,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  modalActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    paddingHorizontal: 6,
    paddingVertical: 6,
    gap: 10,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.bgSage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: Colors.forestDark,
    minWidth: 20,
    textAlign: 'center',
  },
  modalAddBtn: {
    flex: 1,
    backgroundColor: Colors.oliveGreen,
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
  },
  modalAddBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.white,
  },
});
