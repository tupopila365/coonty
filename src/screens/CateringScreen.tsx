import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Shadows } from '../theme';
import { DIETARY_HIGHLIGHTS } from '../data/coontyData';
import { CateringInquiry, DietaryTag, SendChannel, useApp } from '../context/AppContext';
import {
  buildInquiryMessage,
  formatMailtoUrl,
  formatWhatsAppUrl,
  openExternalUrl,
} from '../services/messaging';
import { isCloudBackendConfigured } from '../services/api';

export const CateringScreen: React.FC = () => {
  const { selectedCateringType, inquiries, submitInquiry, siteContent } = useApp();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const packages =
    siteContent.cateringPackages.length > 0
      ? siteContent.cateringPackages
      : [{ id: 'default', label: 'Full Event Catering', rateMin: 28, rateMax: 42 }];
  const guestPresets =
    siteContent.cateringGuestPresets.length > 0
      ? siteContent.cateringGuestPresets
      : [15, 30, 50, 100, 150];

  const [serviceType, setServiceType] = useState(
    selectedCateringType || packages[0].label
  );
  const [guestCount, setGuestCount] = useState(guestPresets[1] || 30);
  const [eventDate, setEventDate] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [contact, setContact] = useState('');
  const [dietaryNeeds, setDietaryNeeds] = useState<DietaryTag[]>([]);
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmed, setConfirmed] = useState<CateringInquiry | null>(null);

  useEffect(() => {
    if (selectedCateringType) {
      setServiceType(selectedCateringType);
    }
  }, [selectedCateringType]);

  const activePricing =
    packages.find((s) => s.label === serviceType) || packages[0];
  const estLow = Math.round(guestCount * activePricing.rateMin);
  const estHigh = Math.round(guestCount * activePricing.rateMax);
  const cur = siteContent.currencySymbol;
  const estimatedRange = `${cur}${estLow.toLocaleString()} – ${cur}${estHigh.toLocaleString()}`;

  const toggleDietary = (tag: DietaryTag) => {
    setDietaryNeeds((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (channel: SendChannel) => {
    if (!customerName.trim() || !contact.trim()) {
      setErrorMsg('Please enter your name and phone or email so Coonty can reach you.');
      return;
    }
    setErrorMsg('');
    const finalDate = eventDate.trim() || 'Flexible date';
    const result = submitInquiry({
      serviceType,
      guestCount,
      eventDate: finalDate,
      customerName: customerName.trim(),
      contact: contact.trim(),
      customerEmail: contact.includes('@') ? contact.trim() : undefined,
      dietaryNeeds,
      notes: notes.trim(),
      estimatedRange,
      sendChannel: channel,
    });

    const msg = buildInquiryMessage({
      inquiryId: result.id,
      serviceType,
      guestCount,
      eventDate: finalDate,
      customerName: result.customerName,
      contact: result.contact,
      dietaryNeeds,
      estimatedRange,
      notes: notes.trim(),
    });

    if (channel === 'whatsapp') {
      await openExternalUrl(formatWhatsAppUrl(siteContent.whatsappNumber, msg));
    } else if (!isCloudBackendConfigured()) {
      await openExternalUrl(
        formatMailtoUrl(
          siteContent.contactEmail,
          `Coonty Catering Quote #${result.id} — ${serviceType}`,
          msg
        )
      );
    }

    setConfirmed(result);
    setEventDate('');
    setNotes('');
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Full-bleed Sage Header */}
      <View style={styles.headerBand}>
        <View style={[styles.container, isDesktop && styles.containerDesktop]}>
          <Text style={styles.eyebrow}>EVENTS & CUSTOM CAKES</Text>
          <Text style={[styles.title, isDesktop && styles.titleDesktop]}>
            Plan Your{' '}
            <Text style={styles.serifItalicGreen}>Coonty Celebration</Text>
          </Text>
          <Text style={[styles.subtitle, { maxWidth: 640 }]}>
            Tell us about your event, custom cake vision, or office gathering and
            receive an instant estimate plus a tailored proposal from our chefs.
          </Text>
        </View>
      </View>

      {/* Main Responsive Body */}
      <View style={styles.bodyOuter}>
        <View style={[styles.container, isDesktop && styles.containerDesktop]}>
          {confirmed && (
            <View style={styles.successCard}>
              <View style={styles.successHeader}>
                <View style={styles.successIcon}>
                  <Ionicons name="checkmark" size={20} color={Colors.white} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.successTitle}>Quote Request Received!</Text>
                  <Text style={styles.successRef}>Reference #{confirmed.id}</Text>
                </View>
              </View>
              <Text style={styles.successBody}>
                Thank you, {confirmed.customerName}! Our Coonty event coordinator
                will contact you at {confirmed.contact} within 2 hours to finalize
                your {confirmed.serviceType.toLowerCase()} for {confirmed.guestCount}{' '}
                guests.
              </Text>
              <TouchableOpacity
                style={styles.dismissBtn}
                onPress={() => setConfirmed(null)}
              >
                <Text style={styles.dismissBtnText}>Submit Another Inquiry</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={isDesktop ? styles.desktopTwoCol : undefined}>
            {/* Left Column: Form */}
            <View style={[styles.formCard, isDesktop && styles.leftCol]}>
              <Text style={styles.fieldLabel}>1. What are we crafting for you?</Text>
              <View style={styles.chipGrid}>
                {packages.map((item) => {
                  const active = serviceType === item.label;
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[styles.choiceChip, active && styles.choiceChipActive]}
                      activeOpacity={0.85}
                      onPress={() => setServiceType(item.label)}
                    >
                      <Text
                        style={[
                          styles.choiceChipText,
                          active && styles.choiceChipTextActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>2. Estimated Guest Count</Text>
              <View style={styles.guestRow}>
                <TouchableOpacity
                  style={styles.guestStepBtn}
                  onPress={() => setGuestCount((g) => Math.max(5, g - 5))}
                >
                  <Ionicons name="remove" size={18} color={Colors.forestDark} />
                </TouchableOpacity>
                <Text style={styles.guestCountValue}>{guestCount} Guests</Text>
                <TouchableOpacity
                  style={styles.guestStepBtn}
                  onPress={() => setGuestCount((g) => g + 5)}
                >
                  <Ionicons name="add" size={18} color={Colors.forestDark} />
                </TouchableOpacity>
              </View>
              <View style={styles.presetRow}>
                {guestPresets.map((num) => (
                  <TouchableOpacity
                    key={num}
                    style={[
                      styles.presetPill,
                      guestCount === num && styles.presetPillActive,
                    ]}
                    onPress={() => setGuestCount(num)}
                  >
                    <Text
                      style={[
                        styles.presetText,
                        guestCount === num && styles.presetTextActive,
                      ]}
                    >
                      {num}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {!isDesktop && (
                <View style={styles.estimateBox}>
                  <View>
                    <Text style={styles.estimateLabel}>ESTIMATED PACKAGE RANGE</Text>
                    <Text style={styles.estimateValue}>{estimatedRange}</Text>
                  </View>
                  <Ionicons name="sparkles-outline" size={24} color={Colors.forestGreen} />
                </View>
              )}

              <Text style={styles.fieldLabel}>3. Dietary Preferences</Text>
              <View style={styles.chipGrid}>
                {DIETARY_HIGHLIGHTS.map((d) => {
                  const active = dietaryNeeds.includes(d.tag);
                  return (
                    <TouchableOpacity
                      key={d.id}
                      style={[styles.dietChip, active && styles.dietChipActive]}
                      onPress={() => toggleDietary(d.tag)}
                    >
                      <Ionicons
                        name={d.icon}
                        size={14}
                        color={active ? Colors.white : Colors.forestGreen}
                      />
                      <Text
                        style={[
                          styles.dietChipText,
                          active && styles.dietChipTextActive,
                        ]}
                      >
                        {d.tag}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>4. Event Details & Contact</Text>
              <View style={isDesktop ? styles.inputRowDesktop : undefined}>
                <TextInput
                  value={eventDate}
                  onChangeText={setEventDate}
                  placeholder="Preferred Event Date (e.g., Sat, June 14)"
                  placeholderTextColor={Colors.textMuted}
                  style={[styles.input, isDesktop && { flex: 1 }]}
                />
                <TextInput
                  value={customerName}
                  onChangeText={setCustomerName}
                  placeholder="Your Full Name *"
                  placeholderTextColor={Colors.textMuted}
                  style={[styles.input, isDesktop && { flex: 1 }]}
                />
              </View>
              <TextInput
                value={contact}
                onChangeText={setContact}
                placeholder="Phone Number or Email *"
                placeholderTextColor={Colors.textMuted}
                style={styles.input}
              />
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Tell us about your menu ideas, cake flavors, theme, or venue..."
                placeholderTextColor={Colors.textMuted}
                style={[styles.input, styles.textArea]}
                multiline
              />

              {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

              <View style={{ gap: 10, marginTop: 4 }}>
                <TouchableOpacity
                  style={[styles.submitBtn, { backgroundColor: '#25D366' }]}
                  activeOpacity={0.88}
                  onPress={() => handleSubmit('whatsapp')}
                >
                  <Ionicons name="logo-whatsapp" size={19} color={Colors.white} />
                  <Text style={styles.submitBtnText}>Send Quote via WhatsApp</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.submitBtn, { backgroundColor: Colors.forestDark }]}
                  activeOpacity={0.88}
                  onPress={() => handleSubmit('email')}
                >
                  <Ionicons name="mail-outline" size={18} color={Colors.white} />
                  <Text style={styles.submitBtnText}>Send Quote via Email</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Right Column: Live Estimate & Coonty Perks (side-by-side on laptop) */}
            <View style={isDesktop ? styles.rightCol : styles.mobileRightCol}>
              {isDesktop && (
                <View style={styles.estimateCardDesktop}>
                  <Text style={styles.estimateLabel}>INSTANT ESTIMATE</Text>
                  <Text style={styles.estimateValueLarge}>{estimatedRange}</Text>
                  <Text style={styles.estimateMeta}>
                    {serviceType} · {guestCount} Guests
                  </Text>
                  <View style={styles.estimateDivider} />
                  <Text style={styles.estimateFootnote}>
                    {siteContent.cateringEstimateNote}
                  </Text>
                </View>
              )}

              <View style={styles.perksCard}>
                <Text style={styles.perksTitle}>{siteContent.cateringPerksTitle}</Text>
                {siteContent.cateringPerks.map((perk, idx) => (
                  <View key={`${idx}-${perk}`} style={styles.perkRow}>
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={Colors.oliveGreen}
                    />
                    <Text style={styles.perkText}>{perk}</Text>
                  </View>
                ))}
              </View>

              {inquiries.length > 0 && (
                <View style={styles.historyWrap}>
                  <Text style={styles.historyHeading}>Your Recent Quote Requests</Text>
                  {inquiries.map((inq) => (
                    <View key={inq.id} style={styles.historyCard}>
                      <View style={styles.historyTop}>
                        <Text style={styles.historyTitle}>{inq.serviceType}</Text>
                        <Text style={styles.historyRef}>{inq.id}</Text>
                      </View>
                      <Text style={styles.historyMeta}>
                        {inq.guestCount} guests · {inq.eventDate} · Est. {inq.estimatedRange}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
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
  content: {
    paddingBottom: 40,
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
    paddingVertical: 22,
  },
  containerDesktop: {
    paddingHorizontal: 36,
    paddingVertical: 30,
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
  },
  desktopTwoCol: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 28,
  },
  leftCol: {
    flex: 1.45,
  },
  rightCol: {
    flex: 0.9,
    gap: 18,
  },
  mobileRightCol: {
    marginTop: 18,
    gap: 16,
  },
  successCard: {
    marginBottom: 20,
    backgroundColor: Colors.bgSage,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.oliveGreen,
  },
  successHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  successIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.oliveGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 18,
    color: Colors.forestDark,
  },
  successRef: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: Colors.forestGreen,
  },
  successBody: {
    fontFamily: Fonts.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  dismissBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: Colors.white,
  },
  dismissBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: Colors.forestDark,
  },
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.card,
  },
  fieldLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.forestDark,
    marginBottom: 10,
    marginTop: 6,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  choiceChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: Colors.bgInput,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  choiceChipActive: {
    backgroundColor: Colors.forestDark,
    borderColor: Colors.forestDark,
  },
  choiceChipText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  choiceChipTextActive: {
    color: Colors.white,
  },
  guestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.bgInput,
    borderRadius: 16,
    padding: 8,
    marginBottom: 10,
  },
  guestStepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  guestCountValue: {
    fontFamily: Fonts.serifBold,
    fontSize: 18,
    color: Colors.forestDark,
  },
  presetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 16,
  },
  presetPill: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: Colors.bgCream,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  presetPillActive: {
    backgroundColor: Colors.badgeSage,
    borderColor: Colors.forestGreen,
  },
  presetText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  presetTextActive: {
    color: Colors.forestDark,
  },
  estimateBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.bgBlush,
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F2E0D5',
  },
  estimateCardDesktop: {
    backgroundColor: Colors.bgBlush,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: '#F2E0D5',
    ...Shadows.card,
  },
  estimateLabel: {
    fontFamily: Fonts.sansBold,
    fontSize: 10.5,
    letterSpacing: 1.1,
    color: Colors.terracotta,
    marginBottom: 4,
  },
  estimateValue: {
    fontFamily: Fonts.serifBold,
    fontSize: 20,
    color: Colors.forestDark,
  },
  estimateValueLarge: {
    fontFamily: Fonts.serifBold,
    fontSize: 32,
    color: Colors.forestDark,
    marginBottom: 6,
  },
  estimateMeta: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.forestGreen,
  },
  estimateDivider: {
    height: 1,
    backgroundColor: '#EBD5C8',
    marginVertical: 14,
  },
  estimateFootnote: {
    fontFamily: Fonts.sansRegular,
    fontSize: 12.5,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  perksCard: {
    backgroundColor: Colors.white,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 12,
    ...Shadows.soft,
  },
  perksTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 19,
    color: Colors.forestDark,
    marginBottom: 2,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  perkText: {
    flex: 1,
    fontFamily: Fonts.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  dietChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: Colors.bgSage,
  },
  dietChipActive: {
    backgroundColor: Colors.oliveGreen,
  },
  dietChipText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.forestDark,
  },
  dietChipTextActive: {
    color: Colors.white,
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
    paddingVertical: 12,
    fontFamily: Fonts.sansRegular,
    fontSize: 14,
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  textArea: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
  errorText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.danger,
    marginBottom: 12,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.oliveGreen,
    paddingVertical: 15,
    borderRadius: 26,
    marginTop: 4,
  },
  submitBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 15,
    color: Colors.white,
  },
  historyWrap: {
    gap: 10,
  },
  historyHeading: {
    fontFamily: Fonts.serifBold,
    fontSize: 18,
    color: Colors.forestDark,
    marginBottom: 2,
  },
  historyCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  historyTitle: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.forestDark,
  },
  historyRef: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: Colors.terracotta,
  },
  historyMeta: {
    fontFamily: Fonts.sansRegular,
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
