import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Text, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

import { CartProvider, useCart } from "./src/context/CartContext";
import {
  HomeScreen, ProductListScreen, ProductDetailsScreen, CartScreen, CheckoutScreen,
  ProfileScreen, RegisterScreen, MyOrdersScreen, AboutScreen, SavedAddressesScreen,
  WishlistScreen, OrderDetailsScreen, NotificationsScreen,
} from "./src/screens/CommerceScreens";

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const GREEN = "#1B7A4E";
const DARK = "#0D3D2A";

const HEADER_STYLE = {
  headerStyle: { backgroundColor: DARK },
  headerTintColor: "#fff",
  headerTitleStyle: { fontWeight: "700", fontSize: 16 },
  headerBackTitleVisible: false,
  headerShadowVisible: false,
};

// ── Cart tab icon with live badge ─────────────────────────────────────────────
function CartTabIcon({ color, size }) {
  const { getCartCount } = useCart();
  const count = getCartCount();
  return (
    <View style={ti.wrap}>
      <Ionicons name="cart-outline" size={size} color={color} />
      {count > 0 && (
        <View style={ti.badge}>
          <Text style={ti.badgeTxt}>{count > 99 ? "99+" : count}</Text>
        </View>
      )}
    </View>
  );
}
const ti = StyleSheet.create({
  wrap: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#f59e0b",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  badgeTxt: { color: "#fff", fontSize: 8, fontWeight: "800" },
});

// ── Bottom tab bar ─────────────────────────────────────────────────────────────
function BottomTabs() {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, Platform.OS === "ios" ? 20 : 8);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: GREEN,
        tabBarInactiveTintColor: "#94a3b8",
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "600",
          marginBottom: 2,
        },
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopWidth: 0.5,
          borderTopColor: "#e2e8f0",
          height: 54 + bottomPad,
          paddingTop: 6,
          paddingBottom: bottomPad,
          elevation: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
          shadowRadius: 8,
        },
        tabBarIcon: ({ color, size, focused }) => {
          // Cart gets special icon with badge
          if (route.name === "Cart")
            return <CartTabIcon color={color} size={size} />;

          const icons = {
            Home: focused ? "home" : "home-outline",
            AboutTab: focused ? "information-circle" : "information-circle-outline",
            Profile: focused ? "person" : "person-outline",
          };
          return (
            <Ionicons
              name={icons[route.name] || "home-outline"}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: "Home" }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{ title: "Cart" }}
      />
      <Tab.Screen
        name="AboutTab"
        component={AboutScreen}
        options={{ title: "About Us" }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
    </Tab.Navigator>
  );
}

// ── Root stack — every screen that can be pushed goes here ────────────────────
function RootNavigator() {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {/* Tab shell — contains Home, Cart, Profile */}
      <RootStack.Screen name="Tabs" component={BottomTabs} />

      {/* Product browsing — navigated to with:
            navigation.navigate('ProductList', { filterCategory, filterBrand,
            filterMaterial, filterLabel })
          All navigate('Products', ...) calls in HomeScreen use 'ProductList'. */}
      <RootStack.Screen
        name="ProductList"
        component={ProductListScreen}
        options={({ route }) => ({
          headerShown: true,
          title: route.params?.filterLabel || "All Products",
          ...HEADER_STYLE,
        })}
      />

      {/* Product detail — headerShown false because screen has its own back btn */}
      <RootStack.Screen
        name="ProductDetails"
        component={ProductDetailsScreen}
        options={{ headerShown: false }}
      />

      {/* Checkout */}
      <RootStack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{ headerShown: true, title: "Checkout", ...HEADER_STYLE }}
      />

      {/* Your Orders — accessible from Profile */}
      <RootStack.Screen
        name="MyOrders"
        component={MyOrdersScreen}
        options={{ headerShown: true, title: "Your Orders", ...HEADER_STYLE }}
      />
      <RootStack.Screen name="OrderDetails" component={OrderDetailsScreen}
        options={{ headerShown: true, title: "Order Details", ...HEADER_STYLE }} />

      {/* Register — accessible from Profile login screen */}
      <RootStack.Screen
        name="Register"
        component={RegisterScreen}
        options={{
          headerShown: true,
          title: "Create Account",
          ...HEADER_STYLE,
        }}
      />

      <RootStack.Screen
        name="About"
        component={AboutScreen}
        options={{ headerShown: true, title: "About Us", ...HEADER_STYLE }}
      />

      <RootStack.Screen
        name="SavedAddresses"
        component={SavedAddressesScreen}
        options={{
          headerShown: true,
          title: "Saved Addresses",
          ...HEADER_STYLE,
        }}
      />

      <RootStack.Screen
        name="Wishlist"
        component={WishlistScreen}
        options={{ headerShown: true, title: "Wishlist", ...HEADER_STYLE }}
      />

      <RootStack.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ headerShown: true, title: "Notifications", ...HEADER_STYLE }}
      />
    </RootStack.Navigator>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <SafeAreaProvider><CartProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </CartProvider></SafeAreaProvider>
  );
}
