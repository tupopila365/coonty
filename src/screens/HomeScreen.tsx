import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Shadows } from '../theme';
import {
  IMAGES,
  TESTIMONIALS,
} from '../data/coontyData';
import { useApp } from '../context/AppContext';
import { MediaView } from '../components/MediaView';
import { formatWhatsAppUrl, openExternalUrl } from '../services/messaging';

export const HomeScreen: React.FC = () => {
  const {
    navigateToMenu,
    navigateToCatering,
    setActiveTab,
    siteContent,
    specials,
    addToCart,
  } = useApp();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;
  const isTablet = width >= 620 && width < 900;
  const activeSpecials = specials.filter((s) => s.active);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. HERO SECTION (Full-bleed Cream Band) */}
      <View style={styles.creamBand}>
        <View style={[styles.sectionInner, isDesktop && styles.sectionInnerDesktop]}>
          <View style={[styles.heroGrid, isDesktop && styles.rowTwoCol]}>
            <View style={[styles.heroCopy, isDesktop && styles.colLeft]}>
              <Text style={styles.eyebrow}>{siteContent.heroEyebrow}</Text>
              <Text style={[styles.heroTitle, isDesktop && styles.heroTitleDesktop]}>
                {siteContent.heroTitlePrefix}{'\n'}
                <Text style={styles.serifItalicGreen}>
                  {siteContent.heroTitleHighlight}
                </Text>{' '}
                {siteContent.heroTitleSuffix}
              </Text>
              <Text style={[styles.heroSubtitle, isDesktop && styles.bodyCopyDesktop]}>
                {siteContent.heroSubtitle}
              </Text>

              <View style={styles.heroButtons}>
                <TouchableOpacity
                  style={styles.primaryBtn}
                  activeOpacity={0.85}
                  onPress={() => navigateToMenu('individual')}
                >
                  <Text style={styles.primaryBtnText}>
                    {siteContent.heroPrimaryBtnText}
                  </Text>
                  <Ionicons name="arrow-forward" size={16} color={Colors.white} />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.secondaryBtn}
                  activeOpacity={0.85}
                  onPress={() => navigateToCatering('Full Event Catering')}
                >
                  <Text style={styles.secondaryBtnText}>
                    {siteContent.heroSecondaryBtnText}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.heroImageWrap, isDesktop && styles.colRight]}>
              <View style={styles.heroGoldenAccent} />
              <View
                style={[styles.heroMediaFrame, isDesktop && styles.heroMediaFrameDesktop]}
              >
                <MediaView
                  imageSource={
                    siteContent.heroMediaUrl && siteContent.heroMediaType === 'image'
                      ? { uri: siteContent.heroMediaUrl }
                      : IMAGES.heroCatering
                  }
                  videoUrl={
                    siteContent.heroMediaType === 'video'
                      ? siteContent.heroMediaUrl
                      : undefined
                  }
                  mediaType={siteContent.heroMediaType}
                  style={styles.heroMediaInner}
                />
              </View>
              {siteContent.heroBadgeText ? (
                <View style={styles.floatingTag}>
                  <Ionicons name="sparkles" size={13} color={Colors.terracotta} />
                  <Text style={styles.floatingTagText}>
                    {siteContent.heroBadgeText}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          {/* Editable Trust Pillars strip */}
          {siteContent.trustPillars.length > 0 && (
            <View style={[styles.trustRow, isDesktop && styles.trustRowDesktop]}>
              {siteContent.trustPillars.map((item, idx) => (
                <View
                  key={item.id}
                  style={[
                    styles.trustItem,
                    idx < siteContent.trustPillars.length - 1 && styles.trustDivider,
                  ]}
                >
                  <Ionicons
                    name={item.icon as keyof typeof Ionicons.glyphMap}
                    size={isDesktop ? 26 : 22}
                    color={Colors.forestGreen}
                  />
                  <Text style={[styles.trustLabel, isDesktop && styles.trustLabelDesktop]}>
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>

      {/* 1B. CURRENT SPECIALS & SHOWCASE (Admin-Editable, supports Photos & Videos!) */}
      {activeSpecials.length > 0 && (
        <View style={styles.blushBand}>
          <View style={[styles.sectionInner, isDesktop && styles.sectionInnerDesktop]}>
            <View style={styles.centeredHeader}>
              <Text style={styles.eyebrow}>LIMITED-TIME OFFERS</Text>
              <Text
                style={[
                  styles.sectionTitle,
                  isDesktop && styles.sectionTitleDesktop,
                  styles.textCenter,
                ]}
              >
                Current <Text style={styles.serifItalicGreen}>Coonty Specials</Text>
              </Text>
            </View>

            <View style={isDesktop ? styles.specialsGridDesktop : styles.specialsStack}>
              {activeSpecials.map((spc) => (
                <View
                  key={spc.id}
                  style={[styles.specialCard, isDesktop && styles.specialCardDesktop]}
                >
                  <MediaView
                    imageSource={spc.image}
                    videoUrl={spc.mediaType === 'video' ? spc.mediaUrl : undefined}
                    mediaType={spc.mediaType}
                    style={[styles.specialMedia, isDesktop && styles.specialMediaDesktop]}
                  />
                  <View style={styles.specialBody}>
                    <View style={styles.specialBadge}>
                      <Text style={styles.specialBadgeText}>{spc.badgeText}</Text>
                    </View>
                    <Text style={styles.specialTitle}>{spc.title}</Text>
                    <Text style={styles.specialDesc}>{spc.description}</Text>

                    <View style={styles.specialFooter}>
                      <View style={styles.specialPriceRow}>
                        <Text style={styles.specialPromoPrice}>
                          {siteContent.currencySymbol}
                          {spc.promoPrice.toFixed(2)}
                        </Text>
                        {spc.originalPrice ? (
                          <Text style={styles.specialOrigPrice}>
                            {siteContent.currencySymbol}
                            {spc.originalPrice.toFixed(2)}
                          </Text>
                        ) : null}
                      </View>

                      <View style={styles.specialBtns}>
                        <TouchableOpacity
                          style={styles.specialOrderBtn}
                          activeOpacity={0.85}
                          onPress={() => {
                            addToCart(
                              {
                                id: spc.id,
                                name: spc.title,
                                category: 'individual',
                                price: spc.promoPrice,
                                unit: 'special offer',
                                description: spc.description,
                                servings: 'Special Bundle',
                                prepTime: 'Made fresh',
                                image: spc.image,
                                dietary: [],
                              },
                              1
                            );
                            setActiveTab('cart');
                          }}
                        >
                          <Text style={styles.specialOrderBtnText}>Order Special</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.specialWaBtn}
                          activeOpacity={0.85}
                          onPress={() => {
                            const url = formatWhatsAppUrl(
                              siteContent.whatsappNumber,
                              `Hi Coonty! I'm interested in your special: ${spc.title} (${siteContent.currencySymbol}${spc.promoPrice.toFixed(2)}).`
                            );
                            openExternalUrl(url);
                          }}
                        >
                          <Ionicons name="logo-whatsapp" size={16} color={Colors.white} />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      )}

      {/* 2. ABOUT COONTY (Full-bleed Soft Sage Band — 100% Editable!) */}
      <View style={styles.sageBand}>
        <View
          style={[
            styles.sectionInner,
            isDesktop && styles.sectionInnerDesktop,
            isDesktop && styles.aboutDesktopRow,
          ]}
        >
          <View style={[styles.aboutVisualWrap, isDesktop && styles.aboutColVisual]}>
            {siteContent.aboutCaptionText ? (
              <View style={styles.handwrittenBadge}>
                <Text style={styles.handwrittenText}>
                  {siteContent.aboutCaptionText}
                </Text>
                <Ionicons
                  name="return-down-forward-outline"
                  size={18}
                  color={Colors.forestDark}
                  style={{ transform: [{ rotate: '45deg' }], marginTop: 2 }}
                />
              </View>
            ) : null}

            <View
              style={[
                styles.organicPhotoFrame,
                isDesktop && styles.organicPhotoFrameDesktop,
              ]}
            >
              <MediaView
                imageSource={
                  siteContent.aboutMediaUrl && siteContent.aboutMediaType === 'image'
                    ? { uri: siteContent.aboutMediaUrl }
                    : IMAGES.aboutTable
                }
                videoUrl={
                  siteContent.aboutMediaType === 'video'
                    ? siteContent.aboutMediaUrl
                    : undefined
                }
                mediaType={siteContent.aboutMediaType}
                style={styles.aboutImage}
              />
            </View>
          </View>

          <View style={[styles.aboutTextWrap, isDesktop && styles.aboutColText]}>
            <Text style={styles.eyebrow}>{siteContent.aboutEyebrow}</Text>
            <Text style={[styles.sectionTitle, isDesktop && styles.sectionTitleDesktop]}>
              {siteContent.aboutTitleMain}
              {'\n'}
              <Text style={styles.serifItalicGreen}>
                {siteContent.aboutTitleHighlight}
              </Text>
            </Text>
            <Text style={[styles.bodyCopy, isDesktop && styles.bodyCopyDesktop]}>
              {siteContent.aboutStory}
            </Text>

            {siteContent.aboutHighlights.length > 0 && (
              <View style={styles.highlightsGrid}>
                {siteContent.aboutHighlights.map((item) => (
                  <View key={item.id} style={styles.highlightCard}>
                    <View
                      style={[
                        styles.highlightIconCircle,
                        item.tone === 'sage'
                          ? { backgroundColor: Colors.badgeSage }
                          : { backgroundColor: Colors.badgeWarm },
                      ]}
                    >
                      <Ionicons
                        name={item.icon as keyof typeof Ionicons.glyphMap}
                        size={19}
                        color={
                          item.tone === 'sage'
                            ? Colors.forestGreen
                            : Colors.terracotta
                        }
                      />
                    </View>
                    <Text style={styles.highlightTitle}>{item.title}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      </View>

      {/* 3. OUR SERVICES (Full-bleed Cream Band — 100% Editable!) */}
      <View style={styles.creamBand}>
        <View style={[styles.sectionInner, isDesktop && styles.sectionInnerDesktop]}>
          <View style={styles.centeredHeader}>
            <Text style={styles.eyebrow}>{siteContent.servicesEyebrow}</Text>
            <Text
              style={[
                styles.sectionTitle,
                isDesktop && styles.sectionTitleDesktop,
                styles.textCenter,
              ]}
            >
              {siteContent.servicesTitle}
            </Text>
            <Text
              style={[
                styles.bodyCopy,
                isDesktop && styles.bodyCopyDesktop,
                styles.textCenter,
                { maxWidth: 540 },
              ]}
            >
              {siteContent.servicesSubtitle}
            </Text>
          </View>

          <View style={styles.servicesGrid}>
            {siteContent.serviceCards.map((service) => {
              const fallbackImg =
                (service.imagePreset && IMAGES[service.imagePreset]) ||
                IMAGES.heroCatering;
              return (
                <TouchableOpacity
                  key={service.id}
                  style={[
                    styles.serviceCard,
                    isDesktop
                      ? styles.serviceCardDesktop
                      : isTablet
                      ? styles.serviceCardTablet
                      : styles.serviceCardMobile,
                  ]}
                  activeOpacity={0.88}
                  onPress={() => {
                    if (service.actionType === 'menu') {
                      navigateToMenu(service.targetCategory || 'all');
                    } else {
                      navigateToCatering(service.targetCateringType);
                    }
                  }}
                >
                  <MediaView
                    imageSource={
                      service.mediaUrl && service.mediaType !== 'video'
                        ? { uri: service.mediaUrl }
                        : fallbackImg
                    }
                    videoUrl={
                      service.mediaType === 'video' ? service.mediaUrl : undefined
                    }
                    mediaType={service.mediaType || 'image'}
                    style={[
                      styles.serviceImage,
                      isDesktop && styles.serviceImageDesktop,
                    ]}
                  />
                  <View style={styles.serviceBody}>
                    <View style={styles.serviceHeaderRow}>
                      <Text style={styles.serviceTitle} numberOfLines={1}>
                        {service.title}
                      </Text>
                      <View
                        style={[
                          styles.arrowCircle,
                          { backgroundColor: service.accentColor },
                        ]}
                      >
                        <Ionicons
                          name="arrow-forward"
                          size={13}
                          color={Colors.white}
                        />
                      </View>
                    </View>
                    <Text style={styles.serviceDesc} numberOfLines={3}>
                      {service.description}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>

      {/* 4. OUR MENU PREVIEW (Full-bleed Soft Sage Band — 100% Editable!) */}
      <View style={styles.sageBand}>
        <View
          style={[
            styles.sectionInner,
            isDesktop && styles.sectionInnerDesktop,
            isDesktop && styles.menuDesktopRow,
          ]}
        >
          <View style={[styles.menuShowcaseLeft, isDesktop && styles.colLeft]}>
            <Text style={styles.eyebrow}>{siteContent.menuEyebrow}</Text>
            <Text style={[styles.sectionTitle, isDesktop && styles.sectionTitleDesktop]}>
              {siteContent.menuTitleMain}
              {'\n'}
              <Text style={styles.serifItalicGreen}>
                {siteContent.menuTitleHighlight}
              </Text>
            </Text>
            <Text style={[styles.bodyCopy, isDesktop && styles.bodyCopyDesktop]}>
              {siteContent.menuSubtitle}
            </Text>

            <TouchableOpacity
              style={[styles.primaryBtn, { alignSelf: 'flex-start', marginTop: 20 }]}
              activeOpacity={0.85}
              onPress={() => navigateToMenu('all')}
            >
              <Text style={styles.primaryBtnText}>{siteContent.menuBtnText}</Text>
              <Ionicons name="arrow-forward" size={16} color={Colors.white} />
            </TouchableOpacity>

            {/* Editable Dietary Icons */}
            {siteContent.menuDietaryItems.length > 0 && (
              <View style={[styles.dietaryRow, { marginTop: 28 }]}>
                {siteContent.menuDietaryItems.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.dietaryItem}
                    activeOpacity={0.8}
                    onPress={() => navigateToMenu('all')}
                  >
                    <View style={styles.dietaryCircle}>
                      <Ionicons
                        name={item.icon as keyof typeof Ionicons.glyphMap}
                        size={18}
                        color={Colors.forestGreen}
                      />
                    </View>
                    <Text style={styles.dietaryLabel}>{item.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Editable Visual Collage (Supports Photos & Autoplaying Videos!) */}
          <View style={[styles.collageContainer, isDesktop && styles.colRight]}>
            {siteContent.menuCollageBadge ? (
              <View style={styles.collageBadge}>
                <Text style={styles.collageBadgeText}>
                  {siteContent.menuCollageBadge}
                </Text>
              </View>
            ) : null}

            <View style={[styles.collageRow, isDesktop && styles.collageRowDesktop]}>
              {siteContent.menuCollageItems[0] && (
                <TouchableOpacity
                  style={styles.collageMain}
                  activeOpacity={0.9}
                  onPress={() =>
                    navigateToMenu(siteContent.menuCollageItems[0].targetCategory)
                  }
                >
                  <MediaView
                    imageSource={
                      siteContent.menuCollageItems[0].mediaUrl &&
                      siteContent.menuCollageItems[0].mediaType !== 'video'
                        ? { uri: siteContent.menuCollageItems[0].mediaUrl }
                        : (siteContent.menuCollageItems[0].imagePreset &&
                            IMAGES[siteContent.menuCollageItems[0].imagePreset]) ||
                          IMAGES.individualMeals
                    }
                    videoUrl={
                      siteContent.menuCollageItems[0].mediaType === 'video'
                        ? siteContent.menuCollageItems[0].mediaUrl
                        : undefined
                    }
                    mediaType={siteContent.menuCollageItems[0].mediaType || 'image'}
                    style={styles.collageMainImg}
                  />
                  <View style={styles.collageCaption}>
                    <Text style={styles.collageCaptionText}>
                      {siteContent.menuCollageItems[0].caption}
                    </Text>
                  </View>
                </TouchableOpacity>
              )}

              <View style={styles.collageRightCol}>
                {siteContent.menuCollageItems.slice(1, 3).map((tile, tIdx) => {
                  const defaultImg =
                    (tile.imagePreset && IMAGES[tile.imagePreset]) ||
                    (tIdx === 0 ? IMAGES.cakesDesserts : IMAGES.heroCatering);
                  return (
                    <TouchableOpacity
                      key={tile.id}
                      style={styles.collageSmall}
                      activeOpacity={0.9}
                      onPress={() => navigateToMenu(tile.targetCategory)}
                    >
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
                        style={styles.collageSmallImg}
                      />
                      <View style={styles.collageCaption}>
                        <Text style={styles.collageCaptionText}>{tile.caption}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* 5. TESTIMONIALS (Full-bleed Warm Blush Band — 3-col on laptop!) */}
      <View style={styles.blushBand}>
        <View style={[styles.sectionInner, isDesktop && styles.sectionInnerDesktop]}>
          <View style={styles.centeredHeader}>
            <Text style={styles.eyebrow}>WHAT OUR CLIENTS SAY</Text>
            <Text
              style={[
                styles.sectionTitle,
                isDesktop && styles.sectionTitleDesktop,
                styles.textCenter,
              ]}
            >
              Real People.{' '}
              <Text style={styles.serifItalicGreen}>Real Moments.</Text>
            </Text>
          </View>

          {isDesktop ? (
            <View style={styles.testimonialGridDesktop}>
              {TESTIMONIALS.map((t) => (
                <View key={t.id} style={styles.testimonialCardDesktop}>
                  <View style={styles.testimonialTop}>
                    <View style={[styles.avatarCircle, { backgroundColor: t.avatarBg }]}>
                      <Text style={styles.avatarInitials}>{t.initials}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.testimonialAuthor}>{t.author}</Text>
                      <Text style={styles.testimonialRole}>{t.role}</Text>
                    </View>
                    <Text style={styles.quoteMark}>“</Text>
                  </View>

                  <Text style={styles.testimonialQuote}>“{t.quote}”</Text>

                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Ionicons
                        key={star}
                        name="star"
                        size={14}
                        color={Colors.amberGold}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.testimonialScroll}
            >
              {TESTIMONIALS.map((t) => (
                <View key={t.id} style={styles.testimonialCard}>
                  <View style={styles.testimonialTop}>
                    <View style={[styles.avatarCircle, { backgroundColor: t.avatarBg }]}>
                      <Text style={styles.avatarInitials}>{t.initials}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.testimonialAuthor}>{t.author}</Text>
                      <Text style={styles.testimonialRole}>{t.role}</Text>
                    </View>
                    <Text style={styles.quoteMark}>“</Text>
                  </View>

                  <Text style={styles.testimonialQuote}>“{t.quote}”</Text>

                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Ionicons
                        key={star}
                        name="star"
                        size={14}
                        color={Colors.amberGold}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>
          )}

          {/* Bottom CTA Banner */}
          <View style={[styles.ctaBanner, isDesktop && styles.ctaBannerDesktop]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.ctaTitle}>Planning an event or craving cake?</Text>
              <Text style={styles.ctaSub}>
                Order individual meals now or get a custom Coonty catering quote in minutes.
              </Text>
            </View>
            <View style={styles.ctaActions}>
              <TouchableOpacity
                style={styles.ctaLightBtn}
                activeOpacity={0.85}
                onPress={() => navigateToCatering('Full Event Catering')}
              >
                <Text style={styles.ctaLightBtnText}>Get a Quote</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.ctaOutlineBtn}
                activeOpacity={0.85}
                onPress={() => navigateToMenu('cakes')}
              >
                <Text style={styles.ctaOutlineBtnText}>Order Cakes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* 6. WEBSITE FOOTER */}
      <View style={styles.footerBand}>
        <View
          style={[
            styles.footerInner,
            isDesktop && styles.footerInnerDesktop,
          ]}
        >
          <View style={styles.footerBrandCol}>
            <View style={styles.footerLogoRow}>
              <Ionicons name="leaf" size={18} color={Colors.amberGold} />
              <Text style={styles.footerBrand}>Coonty</Text>
            </View>
            <Text style={styles.footerDesc}>
              Full-service event catering, bespoke celebration cakes & desserts,
              and freshly prepared individual meals crafted daily.
            </Text>
          </View>

          <View style={styles.footerLinksRow}>
            <View style={styles.footerCol}>
              <Text style={styles.footerColTitle}>Explore</Text>
              <TouchableOpacity onPress={() => navigateToMenu('individual')}>
                <Text style={styles.footerLink}>Individual Meals</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigateToMenu('cakes')}>
                <Text style={styles.footerLink}>Cakes & Desserts</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigateToCatering('Full Event Catering')}>
                <Text style={styles.footerLink}>Event Catering</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.footerCol}>
              <Text style={styles.footerColTitle}>Hours & Kitchen</Text>
              <Text style={styles.footerLink}>{siteContent.kitchenHours}</Text>
              <Text style={styles.footerLink}>Same-day individual delivery</Text>
              <Text style={styles.footerLink}>{siteContent.contactEmail}</Text>
              <TouchableOpacity onPress={() => setActiveTab('admin')}>
                <Text style={[styles.footerLink, { color: Colors.amberGold, marginTop: 4 }]}>
                  Admin Dashboard →
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Colors.bgCream,
  },
  scrollContent: {
    flexGrow: 1,
  },
  creamBand: {
    width: '100%',
    backgroundColor: Colors.bgCream,
    alignItems: 'center',
  },
  sageBand: {
    width: '100%',
    backgroundColor: Colors.bgSage,
    alignItems: 'center',
  },
  blushBand: {
    width: '100%',
    backgroundColor: Colors.bgBlush,
    alignItems: 'center',
  },
  sectionInner: {
    width: '100%',
    maxWidth: 1180,
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  sectionInnerDesktop: {
    paddingHorizontal: 36,
    paddingVertical: 56,
  },
  heroGrid: {
    gap: 24,
  },
  rowTwoCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 48,
  },
  colLeft: {
    flex: 1,
  },
  colRight: {
    flex: 1,
  },
  heroCopy: {},
  eyebrow: {
    fontFamily: Fonts.sansBold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: Colors.terracotta,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  heroTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 34,
    lineHeight: 41,
    color: Colors.forestDark,
    marginBottom: 14,
  },
  heroTitleDesktop: {
    fontSize: 48,
    lineHeight: 56,
  },
  serifItalicGreen: {
    fontFamily: Fonts.serifItalic,
    color: Colors.forestGreen,
    fontStyle: 'italic',
  },
  heroSubtitle: {
    fontFamily: Fonts.sansRegular,
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textSecondary,
    marginBottom: 22,
  },
  bodyCopyDesktop: {
    fontSize: 15,
    lineHeight: 25,
  },
  heroButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.oliveGreen,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 28,
  },
  primaryBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 14,
    color: Colors.white,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1.2,
    borderColor: Colors.forestGreen,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 28,
  },
  secondaryBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 14,
    color: Colors.forestDark,
  },
  heroImageWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroGoldenAccent: {
    position: 'absolute',
    right: 6,
    bottom: -10,
    width: '88%',
    height: '88%',
    borderRadius: 42,
    backgroundColor: '#F3CB6E',
    opacity: 0.45,
  },
  heroMediaFrame: {
    width: '100%',
    height: 230,
    borderRadius: 30,
    borderBottomLeftRadius: 68,
    borderTopRightRadius: 68,
    overflow: 'hidden',
  },
  heroMediaFrameDesktop: {
    height: 360,
    borderBottomLeftRadius: 96,
    borderTopRightRadius: 96,
  },
  heroMediaInner: {
    width: '100%',
    height: '100%',
  },
  floatingTag: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    ...Shadows.soft,
  },
  floatingTagText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: Colors.forestDark,
  },
  trustRow: {
    flexDirection: 'row',
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  trustRowDesktop: {
    marginTop: 44,
    paddingTop: 26,
  },
  trustItem: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  trustDivider: {
    borderRightWidth: 1,
    borderRightColor: Colors.borderLight,
  },
  trustLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    lineHeight: 15,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginTop: 6,
  },
  trustLabelDesktop: {
    fontSize: 13,
    lineHeight: 18,
  },
  aboutDesktopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 54,
  },
  aboutVisualWrap: {
    position: 'relative',
    marginBottom: 24,
    alignItems: 'center',
  },
  aboutColVisual: {
    flex: 0.95,
    marginBottom: 0,
  },
  aboutColText: {
    flex: 1.05,
  },
  handwrittenBadge: {
    position: 'absolute',
    top: -8,
    left: 4,
    zIndex: 3,
    backgroundColor: 'rgba(239, 244, 236, 0.94)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    transform: [{ rotate: '-6deg' }],
  },
  handwrittenText: {
    fontFamily: Fonts.serifItalic,
    fontSize: 15,
    color: Colors.forestDark,
    lineHeight: 19,
  },
  organicPhotoFrame: {
    width: '92%',
    height: 240,
    borderTopLeftRadius: 90,
    borderTopRightRadius: 48,
    borderBottomRightRadius: 96,
    borderBottomLeftRadius: 56,
    overflow: 'hidden',
    ...Shadows.card,
  },
  organicPhotoFrameDesktop: {
    width: '100%',
    height: 390,
    borderTopLeftRadius: 130,
    borderTopRightRadius: 68,
    borderBottomRightRadius: 140,
    borderBottomLeftRadius: 84,
  },
  aboutImage: {
    width: '100%',
    height: '100%',
  },
  aboutTextWrap: {},
  sectionTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 28,
    lineHeight: 34,
    color: Colors.forestDark,
    marginBottom: 12,
  },
  sectionTitleDesktop: {
    fontSize: 38,
    lineHeight: 45,
  },
  bodyCopy: {
    fontFamily: Fonts.sansRegular,
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  highlightsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 22,
  },
  highlightCard: {
    width: '47.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.68)',
    padding: 12,
    borderRadius: 16,
  },
  highlightIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightTitle: {
    flex: 1,
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 17,
    color: Colors.forestDark,
  },
  centeredHeader: {
    alignItems: 'center',
    marginBottom: 28,
  },
  textCenter: {
    textAlign: 'center',
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  serviceCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.card,
  },
  serviceCardDesktop: {
    width: '23.4%',
  },
  serviceCardTablet: {
    width: '48%',
  },
  serviceCardMobile: {
    width: '47.4%',
  },
  serviceImage: {
    width: '100%',
    height: 120,
  },
  serviceImageDesktop: {
    height: 165,
  },
  serviceBody: {
    padding: 14,
  },
  serviceHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 6,
  },
  serviceTitle: {
    flex: 1,
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: Colors.forestDark,
  },
  arrowCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceDesc: {
    fontFamily: Fonts.sansRegular,
    fontSize: 12.5,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  menuDesktopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 48,
  },
  menuShowcaseLeft: {
    marginBottom: 24,
  },
  collageContainer: {},
  collageBadge: {
    alignSelf: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: Colors.sageBorder,
  },
  collageBadgeText: {
    fontFamily: Fonts.serifItalic,
    fontSize: 15,
    color: Colors.forestDark,
  },
  collageRow: {
    flexDirection: 'row',
    gap: 12,
    height: 235,
  },
  collageRowDesktop: {
    height: 340,
  },
  collageMain: {
    flex: 1.15,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    ...Shadows.card,
  },
  collageMainImg: {
    width: '100%',
    height: '100%',
  },
  collageRightCol: {
    flex: 1,
    gap: 12,
  },
  collageSmall: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    ...Shadows.soft,
  },
  collageSmallImg: {
    width: '100%',
    height: '100%',
  },
  collageCaption: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    backgroundColor: 'rgba(22, 54, 35, 0.84)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  collageCaptionText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 11,
    color: Colors.white,
  },
  dietaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: Colors.sageBorder,
  },
  dietaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  dietaryCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: Colors.sageBorder,
  },
  dietaryLabel: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11.5,
    lineHeight: 15,
    color: Colors.forestDark,
    textAlign: 'center',
  },
  testimonialGridDesktop: {
    flexDirection: 'row',
    gap: 20,
  },
  testimonialCardDesktop: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: '#F2E5DC',
    ...Shadows.card,
  },
  testimonialScroll: {
    gap: 14,
    paddingBottom: 6,
  },
  testimonialCard: {
    width: 280,
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#F2E5DC',
    ...Shadows.card,
  },
  testimonialTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.forestDark,
  },
  testimonialAuthor: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.forestDark,
  },
  testimonialRole: {
    fontFamily: Fonts.sansRegular,
    fontSize: 11.5,
    color: Colors.terracotta,
  },
  quoteMark: {
    fontFamily: Fonts.serifBold,
    fontSize: 32,
    color: Colors.sageBorder,
    lineHeight: 32,
  },
  testimonialQuote: {
    fontFamily: Fonts.sansRegular,
    fontSize: 13.5,
    lineHeight: 21,
    color: Colors.textSecondary,
    marginBottom: 14,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 3,
  },
  ctaBanner: {
    marginTop: 28,
    backgroundColor: Colors.forestDark,
    borderRadius: 24,
    padding: 24,
    gap: 16,
  },
  ctaBannerDesktop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 34,
    paddingVertical: 30,
  },
  ctaTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 24,
    color: Colors.white,
    marginBottom: 6,
  },
  ctaSub: {
    fontFamily: Fonts.sansRegular,
    fontSize: 13.5,
    lineHeight: 21,
    color: '#D4E1D6',
  },
  ctaActions: {
    flexDirection: 'row',
    gap: 12,
  },
  ctaLightBtn: {
    backgroundColor: Colors.amberGold,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  ctaLightBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.forestDark,
  },
  ctaOutlineBtn: {
    borderWidth: 1.2,
    borderColor: 'rgba(255,255,255,0.45)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  ctaOutlineBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.white,
  },
  footerBand: {
    width: '100%',
    backgroundColor: '#12291B',
    alignItems: 'center',
  },
  footerInner: {
    width: '100%',
    maxWidth: 1180,
    paddingHorizontal: 20,
    paddingVertical: 32,
    gap: 24,
  },
  footerInnerDesktop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 36,
    paddingVertical: 44,
  },
  footerBrandCol: {
    maxWidth: 340,
  },
  footerLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  footerBrand: {
    fontFamily: Fonts.serifBold,
    fontSize: 22,
    color: Colors.white,
  },
  footerDesc: {
    fontFamily: Fonts.sansRegular,
    fontSize: 13,
    lineHeight: 20,
    color: '#B6C9BC',
  },
  footerLinksRow: {
    flexDirection: 'row',
    gap: 44,
    flexWrap: 'wrap',
  },
  footerCol: {
    gap: 8,
  },
  footerColTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: Colors.amberGold,
    marginBottom: 4,
  },
  footerLink: {
    fontFamily: Fonts.sansRegular,
    fontSize: 13,
    color: '#DDE8E0',
  },
  specialsGridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 20,
  },
  specialsStack: {
    gap: 16,
  },
  specialCard: {
    backgroundColor: Colors.white,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F2E0D5',
    ...Shadows.card,
  },
  specialCardDesktop: {
    width: '48.8%',
  },
  specialMedia: {
    width: '100%',
    height: 195,
  },
  specialMediaDesktop: {
    height: 230,
  },
  specialBody: {
    padding: 18,
  },
  specialBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.badgeWarm,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  specialBadgeText: {
    fontFamily: Fonts.sansBold,
    fontSize: 10.5,
    letterSpacing: 0.8,
    color: Colors.terracotta,
  },
  specialTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 21,
    color: Colors.forestDark,
    marginBottom: 6,
  },
  specialDesc: {
    fontFamily: Fonts.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginBottom: 14,
  },
  specialFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  specialPriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  specialPromoPrice: {
    fontFamily: Fonts.serifBold,
    fontSize: 22,
    color: Colors.forestGreen,
  },
  specialOrigPrice: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  specialBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  specialOrderBtn: {
    backgroundColor: Colors.oliveGreen,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  specialOrderBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12.5,
    color: Colors.white,
  },
  specialWaBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#25D366',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
