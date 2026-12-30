import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts, Shadows } from '../theme';
import { PlacedOrder, SendChannel, useApp } from '../context/AppContext';
import {
  buildOrderMessage,
  formatMailtoUrl,
  formatWhatsAppUrl,
  openExternalUrl,
} from '../services/messaging';
import { isCloudBackendConfigured } from '../services/api';

export const CartScreen: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    updateCartQuantity,
    removeFromCart,
    navigateToMenu,
    placeOrder,
    orders,
    siteContent,
  } = useApp();

  const { width } = useWindowDimensions();
  const isDesktop = width >= 900;

  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [address, setAddress] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedOrder | null>(null);

  const cur = siteContent.currencySymbol;
  const deliveryFee =
    fulfillment === 'delivery' && cart.length > 0 ? siteContent.deliveryFee : 0;
  const total = cartSubtotal + deliveryFee;

  const handleCheckout = async (channel: SendChannel) => {
    if (!customerName.trim()) {
      setErrorMsg('Please enter your name so Coonty knows who the order is for.');
      return;
    }
    if (channel === 'email' && !customerEmail.trim()) {
      setErrorMsg('Please enter your email address to send the order via Email.');
      return;
    }
    if (fulfillment === 'delivery' && !address.trim()) {
      setErrorMsg('Please enter your delivery address before placing your order.');
      return;
    }
    setErrorMsg('');

    const finalAddress =
      fulfillment === 'delivery'
        ? address.trim()
        : 'Coonty Kitchen Studio · Ready in ~30 mins';

    const itemsSnapshot = cart.map((c) => ({
      name: c.menuItem.name,
      quantity: c.quantity,
      price: c.menuItem.price,
      notes: c.notes,
    }));

    const result = placeOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim() || undefined,
      fulfillment,
      address: finalAddress,
      deliveryFee,
      total,
      sendChannel: channel,
    });

    const formattedMessage = buildOrderMessage({
      orderId: result.id,
      customerName: result.customerName,
      customerPhone: result.customerPhone,
      fulfillment,
      address: finalAddress,
      items: itemsSnapshot,
      subtotal: cartSubtotal,
      deliveryFee,
      total,
      currency: cur,
    });

    if (channel === 'whatsapp') {
      const waUrl = formatWhatsAppUrl(siteContent.whatsappNumber, formattedMessage);
      await openExternalUrl(waUrl);
    } else if (!isCloudBackendConfigured()) {
      // Fallback to customer's email app until Neon + Resend backend is deployed
      const mailUrl = formatMailtoUrl(
        siteContent.contactEmail,
        `Coonty Order #${result.id} — ${result.customerName}`,
        formattedMessage
      );
      await openExternalUrl(mailUrl);
    }

    setConfirmedOrder(result);
    setAddress('');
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
          <Text style={styles.eyebrow}>YOUR ORDER</Text>
          <Text style={[styles.title, isDesktop && styles.titleDesktop]}>
            Fresh from{' '}
            <Text style={styles.serifItalicGreen}>Coonty Kitchen</Text>
          </Text>
        </View>
      </View>

      {/* Main Centered Container */}
      <View style={styles.bodyOuter}>
        <View style={[styles.container, isDesktop && styles.containerDesktop]}>
          {confirmedOrder && (
            <View style={styles.confirmCard}>
              <View style={styles.confirmIcon}>
                <Ionicons
                  name={
                    confirmedOrder.sendChannel === 'whatsapp'
                      ? 'logo-whatsapp'
                      : 'mail-outline'
                  }
                  size={24}
                  color={Colors.white}
                />
              </View>
              <Text style={styles.confirmTitle}>Order Saved & Ready!</Text>
              <Text style={styles.confirmSub}>
                Order #{confirmedOrder.id} · {cur}
                {confirmedOrder.total.toFixed(2)} · Sent via{' '}
                {confirmedOrder.sendChannel === 'whatsapp' ? 'WhatsApp' : 'Email'}
              </Text>
              <Text style={styles.confirmBody}>
                Thank you, {confirmedOrder.customerName}! Your order has been recorded
                in Coonty’s kitchen dashboard.{' '}
                {confirmedOrder.fulfillment === 'delivery'
                  ? `Delivering to: ${confirmedOrder.address}`
                  : confirmedOrder.address}
              </Text>
              <TouchableOpacity
                style={styles.browseBtn}
                onPress={() => {
                  setConfirmedOrder(null);
                  navigateToMenu('all');
                }}
              >
                <Text style={styles.browseBtnText}>Order More Food or Cakes</Text>
              </TouchableOpacity>
            </View>
          )}

          {cart.length === 0 ? (
            !confirmedOrder && (
              <View style={styles.emptyCard}>
                <View style={styles.emptyIconCircle}>
                  <Ionicons
                    name="bag-handle-outline"
                    size={32}
                    color={Colors.forestGreen}
                  />
                </View>
                <Text style={styles.emptyTitle}>Your basket is empty</Text>
                <Text style={styles.emptyDesc}>
                  Explore Coonty’s freshly prepared individual meals, artisanal cakes,
                  and catering packages.
                </Text>
                <View
                  style={[
                    styles.emptyActions,
                    isDesktop && styles.emptyActionsDesktop,
                  ]}
                >
                  <TouchableOpacity
                    style={[styles.primaryBtn, isDesktop && { flex: 1 }]}
                    onPress={() => navigateToMenu('individual')}
                  >
                    <Text style={styles.primaryBtnText}>Order Individual Food</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.secondaryBtn, isDesktop && { flex: 1 }]}
                    onPress={() => navigateToMenu('cakes')}
                  >
                    <Text style={styles.secondaryBtnText}>
                      Browse Cakes & Desserts
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )
          ) : (
            <View style={isDesktop ? styles.desktopTwoCol : styles.mobileStack}>
              {/* Left Column: Fulfillment Toggle + Items */}
              <View style={[styles.itemsCol, isDesktop && { flex: 1.3 }]}>
                <View style={styles.toggleRow}>
                  <TouchableOpacity
                    style={[
                      styles.toggleBtn,
                      fulfillment === 'delivery' && styles.toggleBtnActive,
                    ]}
                    onPress={() => setFulfillment('delivery')}
                  >
                    <Ionicons
                      name="bicycle-outline"
                      size={16}
                      color={
                        fulfillment === 'delivery'
                          ? Colors.white
                          : Colors.forestDark
                      }
                    />
                    <Text
                      style={[
                        styles.toggleText,
                        fulfillment === 'delivery' && styles.toggleTextActive,
                      ]}
                    >
                      Delivery
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.toggleBtn,
                      fulfillment === 'pickup' && styles.toggleBtnActive,
                    ]}
                    onPress={() => setFulfillment('pickup')}
                  >
                    <Ionicons
                      name="storefront-outline"
                      size={16}
                      color={
                        fulfillment === 'pickup'
                          ? Colors.white
                          : Colors.forestDark
                      }
                    />
                    <Text
                      style={[
                        styles.toggleText,
                        fulfillment === 'pickup' && styles.toggleTextActive,
                      ]}
                    >
                      Kitchen Pickup
                    </Text>
                  </TouchableOpacity>
                </View>

                {cart.map((item) => (
                  <View key={item.id} style={styles.cartCard}>
                    <Image
                      source={item.menuItem.image}
                      style={styles.itemImg}
                      resizeMode="cover"
                    />
                    <View style={styles.itemInfo}>
                      <View style={styles.itemTopRow}>
                        <Text style={styles.itemName} numberOfLines={2}>
                          {item.menuItem.name}
                        </Text>
                        <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                          <Ionicons
                            name="trash-outline"
                            size={17}
                            color={Colors.textMuted}
                          />
                        </TouchableOpacity>
                      </View>

                      {item.notes ? (
                        <Text style={styles.itemNotes}>Note: {item.notes}</Text>
                      ) : null}

                      <View style={styles.itemBottomRow}>
                        <Text style={styles.itemPrice}>
                          {cur}
                          {(item.menuItem.price * item.quantity).toFixed(2)}
                        </Text>
                        <View style={styles.qtyControls}>
                          <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => updateCartQuantity(item.id, -1)}
                          >
                            <Ionicons
                              name="remove"
                              size={15}
                              color={Colors.forestDark}
                            />
                          </TouchableOpacity>
                          <Text style={styles.qtyText}>{item.quantity}</Text>
                          <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => updateCartQuantity(item.id, 1)}
                          >
                            <Ionicons
                              name="add"
                              size={15}
                              color={Colors.forestDark}
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              {/* Right Column: Customer Info, Summary & WhatsApp / Email Send */}
              <View style={[styles.summaryCard, isDesktop && { flex: 0.95 }]}>
                <Text style={styles.summaryTitle}>Send Your Order</Text>

                <Text style={styles.label}>Your Details</Text>
                <TextInput
                  value={customerName}
                  onChangeText={setCustomerName}
                  placeholder="Your Full Name *"
                  placeholderTextColor={Colors.textMuted}
                  style={styles.input}
                />
                <TextInput
                  value={customerPhone}
                  onChangeText={setCustomerPhone}
                  placeholder="Phone / WhatsApp Number"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="phone-pad"
                  style={styles.input}
                />
                <TextInput
                  value={customerEmail}
                  onChangeText={setCustomerEmail}
                  placeholder="Email Address (for Email receipt)"
                  placeholderTextColor={Colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />

                {fulfillment === 'delivery' ? (
                  <>
                    <Text style={styles.label}>Delivery Address *</Text>
                    <TextInput
                      value={address}
                      onChangeText={setAddress}
                      placeholder="Street address, apartment, delivery note..."
                      placeholderTextColor={Colors.textMuted}
                      style={styles.input}
                    />
                  </>
                ) : (
                  <View style={styles.pickupBanner}>
                    <Ionicons
                      name="location-outline"
                      size={18}
                      color={Colors.forestGreen}
                    />
                    <Text style={styles.pickupText}>
                      Pickup at Coonty Culinary Studio · Ready in ~30 mins
                    </Text>
                  </View>
                )}

                <View style={styles.lineItem}>
                  <Text style={styles.lineLabel}>Subtotal</Text>
                  <Text style={styles.lineValue}>
                    {cur}
                    {cartSubtotal.toFixed(2)}
                  </Text>
                </View>
                <View style={styles.lineItem}>
                  <Text style={styles.lineLabel}>
                    {fulfillment === 'delivery' ? 'Chilled Delivery' : 'Kitchen Pickup'}
                  </Text>
                  <Text style={styles.lineValue}>
                    {deliveryFee === 0 ? 'Free' : `${cur}${deliveryFee.toFixed(2)}`}
                  </Text>
                </View>
                <View style={[styles.lineItem, styles.totalRow]}>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalValue}>
                    {cur}
                    {total.toFixed(2)}
                  </Text>
                </View>

                {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

                <View style={styles.sendButtonsWrap}>
                  <TouchableOpacity
                    style={styles.whatsappBtn}
                    activeOpacity={0.88}
                    onPress={() => handleCheckout('whatsapp')}
                  >
                    <Ionicons name="logo-whatsapp" size={19} color={Colors.white} />
                    <Text style={styles.checkoutBtnText}>
                      Send Order via WhatsApp
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.emailBtn}
                    activeOpacity={0.88}
                    onPress={() => handleCheckout('email')}
                  >
                    <Ionicons name="mail-outline" size={18} color={Colors.white} />
                    <Text style={styles.checkoutBtnText}>Send Order via Email</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* Past Orders */}
          {orders.length > 0 && (
            <View style={styles.pastOrders}>
              <Text style={styles.pastHeading}>Recent Orders</Text>
              <View style={isDesktop ? styles.pastGridDesktop : styles.pastListMobile}>
                {orders.map((ord) => (
                  <View
                    key={ord.id}
                    style={[styles.pastCard, isDesktop && styles.pastCardDesktop]}
                  >
                    <View style={styles.pastTop}>
                      <Text style={styles.pastId}>Order #{ord.id}</Text>
                      <Text style={styles.pastTotal}>
                        {cur}
                        {ord.total.toFixed(2)}
                      </Text>
                    </View>
                    <Text style={styles.pastMeta}>
                      {ord.items.reduce((s, i) => s + i.quantity, 0)} items ·{' '}
                      {ord.sendChannel === 'whatsapp' ? 'WhatsApp' : 'Email'} ·{' '}
                      {ord.status} · {ord.createdAt}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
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
    paddingVertical: 20,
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
    marginBottom: 4,
  },
  title: {
    fontFamily: Fonts.serifBold,
    fontSize: 28,
    color: Colors.forestDark,
  },
  titleDesktop: {
    fontSize: 38,
  },
  serifItalicGreen: {
    fontFamily: Fonts.serifItalic,
    color: Colors.forestGreen,
    fontStyle: 'italic',
  },
  desktopTwoCol: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 28,
  },
  mobileStack: {
    gap: 16,
  },
  itemsCol: {
    gap: 14,
  },
  confirmCard: {
    maxWidth: 560,
    alignSelf: 'center',
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.sageBorder,
    marginBottom: 24,
    ...Shadows.card,
  },
  confirmIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Colors.oliveGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  confirmTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 23,
    color: Colors.forestDark,
    marginBottom: 4,
  },
  confirmSub: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.terracotta,
    marginBottom: 10,
  },
  confirmBody: {
    fontFamily: Fonts.sansRegular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  browseBtn: {
    backgroundColor: Colors.forestDark,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 24,
  },
  browseBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13.5,
    color: Colors.white,
  },
  emptyCard: {
    maxWidth: 560,
    alignSelf: 'center',
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.card,
  },
  emptyIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.bgSage,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 22,
    color: Colors.forestDark,
    marginBottom: 6,
  },
  emptyDesc: {
    fontFamily: Fonts.sansRegular,
    fontSize: 14,
    lineHeight: 21,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 22,
  },
  emptyActions: {
    width: '100%',
    gap: 10,
  },
  emptyActionsDesktop: {
    flexDirection: 'row',
  },
  primaryBtn: {
    backgroundColor: Colors.oliveGreen,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 24,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 14,
    color: Colors.white,
  },
  secondaryBtn: {
    backgroundColor: Colors.bgSage,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 24,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 14,
    color: Colors.forestDark,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 14,
  },
  toggleBtnActive: {
    backgroundColor: Colors.forestDark,
  },
  toggleText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.forestDark,
  },
  toggleTextActive: {
    color: Colors.white,
  },
  cartCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 14,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.soft,
  },
  itemImg: {
    width: 82,
    height: 82,
    borderRadius: 14,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemName: {
    flex: 1,
    fontFamily: Fonts.serifBold,
    fontSize: 16,
    color: Colors.forestDark,
  },
  itemNotes: {
    fontFamily: Fonts.sansRegular,
    fontSize: 11.5,
    color: Colors.terracotta,
    marginTop: 2,
  },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  itemPrice: {
    fontFamily: Fonts.sansBold,
    fontSize: 16,
    color: Colors.forestGreen,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.bgSage,
    borderRadius: 16,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  qtyBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontFamily: Fonts.sansBold,
    fontSize: 13,
    color: Colors.forestDark,
    minWidth: 16,
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: Colors.white,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.card,
  },
  summaryTitle: {
    fontFamily: Fonts.serifBold,
    fontSize: 20,
    color: Colors.forestDark,
    marginBottom: 12,
  },
  label: {
    fontFamily: Fonts.sansBold,
    fontSize: 12.5,
    color: Colors.forestDark,
    marginBottom: 6,
    marginTop: 4,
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
    marginBottom: 10,
  },
  pickupBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.bgSage,
    padding: 12,
    borderRadius: 14,
    marginBottom: 14,
  },
  pickupText: {
    flex: 1,
    fontFamily: Fonts.sansMedium,
    fontSize: 12.5,
    color: Colors.forestDark,
  },
  lineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  lineLabel: {
    fontFamily: Fonts.sansRegular,
    fontSize: 13.5,
    color: Colors.textSecondary,
  },
  lineValue: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13.5,
    color: Colors.textPrimary,
  },
  totalRow: {
    marginTop: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    marginBottom: 14,
  },
  totalLabel: {
    fontFamily: Fonts.serifBold,
    fontSize: 18,
    color: Colors.forestDark,
  },
  totalValue: {
    fontFamily: Fonts.serifBold,
    fontSize: 20,
    color: Colors.forestDark,
  },
  errorText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 12,
    color: Colors.danger,
    marginBottom: 10,
  },
  sendButtonsWrap: {
    gap: 10,
  },
  whatsappBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#25D366',
    paddingVertical: 14,
    borderRadius: 24,
  },
  emailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.forestDark,
    paddingVertical: 14,
    borderRadius: 24,
  },
  checkoutBtnText: {
    fontFamily: Fonts.sansBold,
    fontSize: 14.5,
    color: Colors.white,
  },
  pastOrders: {
    marginTop: 28,
    gap: 12,
  },
  pastHeading: {
    fontFamily: Fonts.serifBold,
    fontSize: 20,
    color: Colors.forestDark,
  },
  pastListMobile: {
    gap: 10,
  },
  pastGridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
  },
  pastCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  pastCardDesktop: {
    width: '48.8%',
  },
  pastTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  pastId: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.forestDark,
  },
  pastTotal: {
    fontFamily: Fonts.sansBold,
    fontSize: 14,
    color: Colors.forestGreen,
  },
  pastMeta: {
    fontFamily: Fonts.sansRegular,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
});
