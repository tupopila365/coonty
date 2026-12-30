import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts } from '../theme';
import { TabKey, useApp } from '../context/AppContext';

const DESKTOP_NAV: { key: TabKey; label: string }[] = [
  { key: 'home', label: 'Home' },
  { key: 'menu', label: 'Menu & Orders' },
  { key: 'catering', label: 'Catering & Cakes' },
  { key: 'cart', label: 'My Basket' },
];

export const Header: React.FC = () => {
  const { activeTab, setActiveTab, cartCount, siteContent } = useApp();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 860;

  return (
    <View style={styles.outerBar}>
      <View style={[styles.container, isDesktop && styles.containerDesktop]}>
        <TouchableOpacity
          style={styles.brandRow}
          activeOpacity={0.8}
          onPress={() => setActiveTab('home')}
        >
          <View style={styles.logoMark}>
            <Ionicons name="leaf" size={18} color={Colors.forestGreen} />
          </View>
          <View>
            <Text style={styles.brandName}>{siteContent.brandName}</Text>
            <Text style={styles.brandTag}>{siteContent.brandTagline}</Text>
          </View>
        </TouchableOpacity>

        {isDesktop && (
          <View style={styles.navLinks}>
            {DESKTOP_NAV.map((item) => {
              const active = activeTab === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.navLinkBtn, active && styles.navLinkBtnActive]}
                  activeOpacity={0.8}
                  onPress={() => setActiveTab(item.key)}
                >
                  <Text
                    style={[
                      styles.navLinkText,
                      active && styles.navLinkTextActive,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.quotePill}
            activeOpacity={0.85}
            onPress={() => setActiveTab('catering')}
          >
            <Text style={styles.quotePillText}>
              {isDesktop ? 'Get a Quote' : 'Book Event'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.cartBtn,
              activeTab === 'admin' && styles.cartBtnActive,
            ]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('admin')}
            accessibilityLabel="Open Admin Dashboard"
          >
            <Ionicons
              name={activeTab === 'admin' ? 'shield-checkmark' : 'shield-outline'}
              size={18}
              color={activeTab === 'admin' ? Colors.white : Colors.forestDark}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.cartBtn, activeTab === 'cart' && styles.cartBtnActive]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('cart')}
          >
            <Ionicons
              name={activeTab === 'cart' ? 'bag-handle' : 'bag-handle-outline'}
              size={20}
              color={activeTab === 'cart' ? Colors.white : Colors.forestDark}
            />
            {cartCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {cartCount > 99 ? '99+' : cartCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerBar: {
    width: '100%',
    backgroundColor: Colors.bgCream,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 1180,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  containerDesktop: {
    paddingHorizontal: 32,
    paddingVertical: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoMark: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.badgeSage,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.sageBorder,
  },
  brandName: {
    fontFamily: Fonts.serifBold,
    fontSize: 23,
    color: Colors.forestDark,
    lineHeight: 25,
    letterSpacing: 0.2,
  },
  brandTag: {
    fontFamily: Fonts.sansMedium,
    fontSize: 10,
    color: Colors.terracotta,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginTop: 1,
  },
  navLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  navLinkBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
  },
  navLinkBtnActive: {
    backgroundColor: Colors.bgSage,
  },
  navLinkText: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  navLinkTextActive: {
    fontFamily: Fonts.sansBold,
    color: Colors.forestDark,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quotePill: {
    backgroundColor: Colors.oliveGreen,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 22,
  },
  quotePillText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 13,
    color: Colors.white,
  },
  cartBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartBtnActive: {
    backgroundColor: Colors.forestGreen,
    borderColor: Colors.forestGreen,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: Colors.bgCream,
  },
  badgeText: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    color: Colors.white,
  },
});
