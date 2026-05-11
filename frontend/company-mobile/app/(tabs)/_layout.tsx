import { Tabs } from "expo-router";

import {
  Ionicons,
} from "@expo/vector-icons";

import {
  useEffect,
  useState,
} from "react";

import { getStoredItem } from "@/services/storage";

export default function TabsLayout() {
  const [darkMode, setDarkMode] =
    useState(false);

  const [language, setLanguage] =
    useState("English");

  // =========================
  // LOAD SETTINGS
  // =========================

  useEffect(() => {
    const loadSettings = async () => {
      const savedDark =
        await getStoredItem(
          "dark_mode"
        );

      const savedLanguage =
        await getStoredItem(
          "language"
        );

      if (savedDark) {
        setDarkMode(
          savedDark === "true"
        );
      }

      if (savedLanguage) {
        setLanguage(
          savedLanguage
        );
      }
    };

    loadSettings();

    const interval =
      setInterval(loadSettings, 500);

    return () =>
      clearInterval(interval);
  }, []);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarStyle: {
          backgroundColor:
            darkMode
              ? "#111827"
              : "white",

          borderTopColor:
            darkMode
              ? "#374151"
              : "#e5e7eb",

          height: 70,

          paddingBottom: 10,
        },

        tabBarActiveTintColor:
          "#2563eb",

        tabBarInactiveTintColor:
          darkMode
            ? "#9ca3af"
            : "#6b7280",
      }}
    >
      {/* HOME */}
      <Tabs.Screen
        name="home"
        options={{
          title:
            language ===
            "Norwegian"
              ? "Hjem"
              : "Home",

          tabBarIcon: ({
            color,
            size,
          }) => (
            <Ionicons
              name="home"
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* COMPANY */}
      <Tabs.Screen
        name="company"
        options={{
          title:
            language ===
            "Norwegian"
              ? "Selskap"
              : "Company",

          tabBarIcon: ({
            color,
            size,
          }) => (
            <Ionicons
              name="business"
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* PROFILE */}
      <Tabs.Screen
        name="profile"
        options={{
          title:
            language ===
            "Norwegian"
              ? "Profil"
              : "Profile",

          tabBarIcon: ({
            color,
            size,
          }) => (
            <Ionicons
              name="person"
              size={size}
              color={color}
            />
          ),
        }}
      />

      {/* SETTINGS */}
      <Tabs.Screen
        name="settings"
        options={{
          title:
            language ===
            "Norwegian"
              ? "Innstillinger"
              : "Settings",

          tabBarIcon: ({
            color,
            size,
          }) => (
            <Ionicons
              name="settings"
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
