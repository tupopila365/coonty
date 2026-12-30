import React from 'react';
import {
  View,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
  PlayfairDisplay_600SemiBold_Italic,
} from '@expo-google-fonts/playfair-display';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

import { Colors } from './src/theme';
import { AppProvider, useApp } from './src/context/AppContext';
import { Header } from './src/components/Header';
import { BottomTabBar } from './src/components/BottomTabBar';
import { HomeScreen } from './src/screens/HomeScreen';
import { MenuScreen } from './src/screens/MenuScreen';
import { CateringScreen } from './src/screens/CateringScreen';
import { CartScreen } from './src/screens/CartScreen';
import { AdminScreen } from './src/screens/AdminScreen';

const MainShell: React.FC = () => {
  const { activeTab } = useApp();
  const { width } = useWindowDimensions();
  const isDesktop = width >= 860;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.appFrame}>
        <Header />
        <View style={styles.content}>
          {activeTab === 'home' && <HomeScreen />}
          {activeTab === 'menu' && <MenuScreen />}
          {activeTab === 'catering' && <CateringScreen />}
          {activeTab === 'cart' && <CartScreen />}
          {activeTab === 'admin' && <AdminScreen />}
        </View>
        {!isDesktop && <BottomTabBar />}
      </View>
    </SafeAreaView>
  );
};

export default function App() {
  const [fontsLoaded] = useFonts({
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
    PlayfairDisplay_600SemiBold_Italic,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={Colors.forestGreen} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <AppProvider>
        <MainShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.bgCream,
  },
  appFrame: {
    flex: 1,
    width: '100%',
    backgroundColor: Colors.bgCream,
  },
  content: {
    flex: 1,
    width: '100%',
  },
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bgCream,
  },
});
