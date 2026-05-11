import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useRouter } from "expo-router";

import { searchCompanies } from "@/services/api";

import {
  getStoredItem,
  getStoredJson,
  removeStoredItem,
  setStoredItem,
  setStoredJson,
} from "@/services/storage";

const { width } =
  Dimensions.get("window");

const isDesktop = width > 700;

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  read: boolean;
};

const labels = {
  English: {
    title: "Company Search",
    notifications: "Notifications",
    logout: "Logout",
    admin: "Admin",
    profile: "Profile",
    settings: "Settings",
    placeholder: "Search companies...",
    search: "Search",
    noResults: "No companies found.",
    searchFailed:
      "Search failed. Check your login and API connection.",
    close: "Close",
    clearNotifications:
      "Clear Notifications",
    noNotifications:
      "No notifications yet.",
    completed: "Search completed",
    found: "result(s) found for",
  },
  Norwegian: {
    title: "Selskapsok",
    notifications: "Varsler",
    logout: "Logg ut",
    admin: "Admin",
    profile: "Profil",
    settings: "Innstillinger",
    placeholder: "Sok etter selskaper...",
    search: "Sok",
    noResults: "Ingen selskaper funnet.",
    searchFailed:
      "Sok mislyktes. Sjekk innlogging og API-tilkobling.",
    close: "Lukk",
    clearNotifications: "Tomm varsler",
    noNotifications: "Ingen varsler ennå.",
    completed: "Sok fullfort",
    found: "resultat(er) funnet for",
  },
  Urdu: {
    title: "کمپنی تلاش",
    notifications: "اطلاعات",
    logout: "لاگ آؤٹ",
    admin: "ایڈمن",
    profile: "پروفائل",
    settings: "سیٹنگز",
    placeholder: "کمپنیاں تلاش کریں...",
    search: "تلاش",
    noResults: "کوئی کمپنی نہیں ملی۔",
    searchFailed:
      "تلاش ناکام ہوگئی۔ لاگ ان اور API کنکشن چیک کریں۔",
    close: "بند کریں",
    clearNotifications:
      "اطلاعات صاف کریں",
    noNotifications:
      "ابھی کوئی اطلاع نہیں۔",
    completed: "تلاش مکمل ہوئی",
    found: "نتائج ملے برائے",
  },
  Arabic: {
    title: "بحث الشركات",
    notifications: "الإشعارات",
    logout: "تسجيل الخروج",
    admin: "المشرف",
    profile: "الملف الشخصي",
    settings: "الإعدادات",
    placeholder: "ابحث عن الشركات...",
    search: "بحث",
    noResults: "لم يتم العثور على شركات.",
    searchFailed:
      "فشل البحث. تحقق من تسجيل الدخول واتصال API.",
    close: "إغلاق",
    clearNotifications:
      "مسح الإشعارات",
    noNotifications:
      "لا توجد إشعارات بعد.",
    completed: "اكتمل البحث",
    found: "نتيجة لـ",
  },
};

function extractCompanyList(data: any) {
  const possibleList =
    data?._embedded?.enheter ??
    data?.enheter ??
    data?.items ??
    data;

  if (Array.isArray(possibleList)) {
    return possibleList;
  }

  return [];
}

export default function HomePage() {
  const [query, setQuery] =
    useState("");

  const [results, setResults] =
    useState<any[]>([]);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [darkMode, setDarkMode] =
    useState(false);

  const [language, setLanguage] =
    useState("English");

  const [notifications, setNotifications] =
    useState<NotificationItem[]>([]);

  const [notificationsOpen, setNotificationsOpen] =
    useState(false);

  const router = useRouter();

  const colors = {
    page: darkMode ? "#111827" : "#f4f6f8",
    card: darkMode ? "#1f2937" : "white",
    text: darkMode ? "white" : "#111827",
    muted: darkMode ? "#d1d5db" : "#374151",
    border: darkMode ? "#374151" : "#ddd",
  };

  const unreadCount =
    notifications.filter((item) => !item.read)
      .length;

  const text =
    labels[
      language as keyof typeof labels
    ] || labels.English;

  const loadSettings = async () => {
    const savedDark =
      await getStoredItem("dark_mode");

    const savedLanguage =
      await getStoredItem("language");

    const savedNotifications =
      await getStoredJson<NotificationItem[]>(
        "notifications_data",
        []
      );

    setDarkMode(savedDark === "true");

    if (savedLanguage) {
      setLanguage(savedLanguage);
    }

    setNotifications(savedNotifications);
  };

  useEffect(() => {
    loadSettings();
    const interval = setInterval(
      loadSettings,
      1000
    );

    return () =>
      clearInterval(interval);
  }, []);

  const saveNotification = async (
    notification: NotificationItem
  ) => {
    const next = [
      notification,
      ...notifications,
    ].slice(0, 20);

    setNotifications(next);
    await setStoredJson(
      "notifications_data",
      next
    );
  };

  const handleSearch = async () => {
    if (!query.trim()) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data =
        await searchCompanies(query);

      const list = extractCompanyList(data);

      setResults(list);

      const currentCount = Number(
        (await getStoredItem(
          "search_count"
        )) || "0"
      );

      await setStoredItem(
        "search_count",
        String(currentCount + 1)
      );

      await saveNotification({
        id: Date.now().toString(),
        title: text.completed,
        message: `${list.length} ${text.found} "${query}".`,
        read: false,
      });

      const reports =
        await getStoredJson<any[]>(
          "company_reports",
          []
        );

      const nextReports = [
        ...list.slice(0, 5).map((item: any) => ({
          name: item.navn,
          orgnr: item.organisasjonsnummer,
        })),
        ...reports,
      ].slice(0, 30);

      await setStoredJson(
        "company_reports",
        nextReports
      );
    } catch (err: any) {
      setError(
        err.message ||
          text.searchFailed
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await removeStoredItem("access_token");
    router.replace("/");
  };

  const markNotificationsRead = async () => {
    const next = notifications.map(
      (item) => ({
        ...item,
        read: true,
      })
    );

    setNotifications(next);
    await setStoredJson(
      "notifications_data",
      next
    );
  };

  const clearNotifications = async () => {
    setNotifications([]);
    await setStoredJson(
      "notifications_data",
      []
    );
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.page,
        alignItems: "center",
        paddingTop: 42,
        paddingHorizontal: 14,
      }}
    >
      <View
        style={{
          width: isDesktop ? 700 : "100%",
          maxWidth: 700,
        }}
      >
        <View
          style={{
            flexDirection: isDesktop
              ? "row"
              : "column",
            justifyContent: "space-between",
            gap: 14,
            marginBottom: 22,
          }}
        >
          <Text
            style={{
              fontSize: isDesktop ? 30 : 26,
              fontWeight: "bold",
              color: colors.text,
            }}
          >
            {text.title}
          </Text>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 10,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                setNotificationsOpen(true);
                markNotificationsRead();
              }}
              style={{
                backgroundColor: colors.card,
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: 10,
              }}
            >
              <Text
                style={{
                  color: colors.text,
                  fontSize: 16,
                  fontWeight: "700",
                }}
              >
                {text.notifications} {unreadCount}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              style={{
                backgroundColor: "#dc2626",
                paddingHorizontal: 18,
                paddingVertical: 10,
                borderRadius: 10,
              }}
            >
              <Text style={{ color: "white" }}>
                {text.logout}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 10,
            marginBottom: 20,
          }}
        >
          {[
            [text.admin, "/admin", "#111827"],
            [text.profile, "/profile", "#374151"],
            [text.settings, "/settings", "#6b7280"],
          ].map(([label, href, color]) => (
            <TouchableOpacity
              key={label}
              onPress={() =>
                router.push(href as any)
              }
              style={{
                backgroundColor: color,
                paddingHorizontal: 14,
                paddingVertical: 12,
                borderRadius: 10,
                minWidth: 96,
              }}
            >
              <Text
                style={{
                  color: "white",
                  textAlign: "center",
                }}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View
          style={{
            flexDirection: isDesktop
              ? "row"
              : "column",
            gap: 10,
            marginBottom: 12,
          }}
        >
          <TextInput
            placeholder={text.placeholder}
            placeholderTextColor="#9ca3af"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={handleSearch}
            style={{
              flex: 1,
              backgroundColor: colors.card,
              color: colors.text,
              padding: 14,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          />

          <TouchableOpacity
            onPress={handleSearch}
            style={{
              backgroundColor: "#16a34a",
              paddingHorizontal: 22,
              paddingVertical: 14,
              justifyContent: "center",
              borderRadius: 10,
            }}
          >
            <Text
              style={{
                color: "white",
                fontWeight: "600",
                textAlign: "center",
              }}
            >
              {text.search}
            </Text>
          </TouchableOpacity>
        </View>

        {error ? (
          <Text
            style={{
              color: "#dc2626",
              marginBottom: 12,
            }}
          >
            {error}
          </Text>
        ) : null}

        {loading && (
          <ActivityIndicator
            size="large"
            color="#2563eb"
          />
        )}

        {!loading &&
        !error &&
        query.trim() &&
        results.length === 0 ? (
          <Text
            style={{
              color: colors.muted,
              marginBottom: 12,
            }}
          >
            {text.noResults}
          </Text>
        ) : null}

        <FlatList
          data={results}
          keyExtractor={(item) =>
            item.organisasjonsnummer
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                router.push(
                  `/company/${item.organisasjonsnummer}` as any
                )
              }
            >
              <View
                style={{
                  backgroundColor: colors.card,
                  padding: 18,
                  borderRadius: 12,
                  marginBottom: 14,
                }}
              >
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: "700",
                    marginBottom: 5,
                    color: colors.text,
                  }}
                >
                  {item.navn}
                </Text>
                <Text
                  style={{
                    color: colors.muted,
                  }}
                >
                  {item.organisasjonsnummer}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>

      <Modal
        visible={notificationsOpen}
        transparent
        animationType="slide"
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.45)",
            justifyContent: "center",
            padding: 18,
          }}
        >
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 18,
              padding: 20,
              maxHeight: "80%",
            }}
          >
            <TouchableOpacity
              onPress={() =>
                setNotificationsOpen(false)
              }
            >
              <Text
                style={{
                  color: "#2563eb",
                  fontWeight: "700",
                  marginBottom: 18,
                }}
              >
                {text.close}
              </Text>
            </TouchableOpacity>

            <Text
              style={{
                color: colors.text,
                fontSize: 24,
                fontWeight: "bold",
                marginBottom: 16,
              }}
            >
              {text.notifications}
            </Text>

            {notifications.length === 0 ? (
              <Text style={{ color: colors.muted }}>
                {text.noNotifications}
              </Text>
            ) : (
              notifications.map((item) => (
                <View
                  key={item.id}
                  style={{
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                  }}
                >
                  <Text
                    style={{
                      color: colors.text,
                      fontWeight: "700",
                    }}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={{
                      color: colors.muted,
                      marginTop: 4,
                    }}
                  >
                    {item.message}
                  </Text>
                </View>
              ))
            )}

            <TouchableOpacity
              onPress={clearNotifications}
              style={{
                backgroundColor: "#dc2626",
                padding: 14,
                borderRadius: 10,
                marginTop: 18,
              }}
            >
              <Text
                style={{
                  color: "white",
                  textAlign: "center",
                  fontWeight: "700",
                }}
              >
                {text.clearNotifications}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
