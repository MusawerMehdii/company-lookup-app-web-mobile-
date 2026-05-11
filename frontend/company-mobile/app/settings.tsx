import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  Modal,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import {
  getStoredItem,
  setStoredItem,
} from "@/services/storage";

const copy = {
  English: {
    back: "Back",
    title: "Settings",
    darkMode: "Dark Mode",
    notifications: "Notifications",
    analytics: "Analytics",
    changePassword: "Change Password",
    language: "Language",
    about: "About App",
    terms: "Terms & Conditions",
    privacy: "Privacy Policy",
    close: "Close",
    selectLanguage: "Select Language",
    savePassword: "Save Password",
    oldPassword: "Old Password",
    newPassword: "New Password",
    passwordHint:
      "Use 123456 as the old password until you change it.",
    passwordSuccess:
      "Password updated. Use the new password next time.",
    aboutBody:
      "Company Search helps authenticated users search company registry data, review company records, and manage account settings.",
    termsBody:
      "Use this app only for lawful business lookup and account management. Admin actions should be limited to authorized users.",
    privacyBody:
      "Profile preferences are stored on this device. Authentication is handled by Auth0, and company data is loaded from the connected API.",
  },
  Norwegian: {
    back: "Tilbake",
    title: "Innstillinger",
    darkMode: "Mork modus",
    notifications: "Varsler",
    analytics: "Analyse",
    changePassword: "Endre passord",
    language: "Sprak",
    about: "Om appen",
    terms: "Vilkar",
    privacy: "Personvern",
    close: "Lukk",
    selectLanguage: "Velg sprak",
    savePassword: "Lagre passord",
    oldPassword: "Gammelt passord",
    newPassword: "Nytt passord",
    passwordHint:
      "Bruk 123456 som gammelt passord til du endrer det.",
    passwordSuccess:
      "Passordet er oppdatert. Bruk det nye passordet neste gang.",
    aboutBody:
      "Company Search hjelper innloggede brukere med a soke i selskapsdata, se selskapsregistre og administrere kontoinnstillinger.",
    termsBody:
      "Bruk appen bare til lovlig firmaundersokelse og kontoadministrasjon. Adminhandlinger bor bare brukes av autoriserte brukere.",
    privacyBody:
      "Profilvalg lagres pa denne enheten. Innlogging handteres av Auth0, og selskapsdata hentes fra den tilkoblede API-en.",
  },
  Urdu: {
    back: "Back",
    title: "Settings",
    darkMode: "Dark Mode",
    notifications: "Notifications",
    analytics: "Analytics",
    changePassword: "Change Password",
    language: "Language",
    about: "About App",
    terms: "Terms & Conditions",
    privacy: "Privacy Policy",
    close: "Close",
    selectLanguage: "Select Language",
    savePassword: "Save Password",
    oldPassword: "Old Password",
    newPassword: "New Password",
    passwordHint:
      "Use 123456 as the old password until you change it.",
    passwordSuccess:
      "Password updated. Use the new password next time.",
    aboutBody:
      "Company Search helps authenticated users search company registry data, review company records, and manage account settings.",
    termsBody:
      "Use this app only for lawful business lookup and account management. Admin actions should be limited to authorized users.",
    privacyBody:
      "Profile preferences are stored on this device. Authentication is handled by Auth0, and company data is loaded from the connected API.",
  },
  Arabic: {
    back: "Back",
    title: "Settings",
    darkMode: "Dark Mode",
    notifications: "Notifications",
    analytics: "Analytics",
    changePassword: "Change Password",
    language: "Language",
    about: "About App",
    terms: "Terms & Conditions",
    privacy: "Privacy Policy",
    close: "Close",
    selectLanguage: "Select Language",
    savePassword: "Save Password",
    oldPassword: "Old Password",
    newPassword: "New Password",
    passwordHint:
      "Use 123456 as the old password until you change it.",
    passwordSuccess:
      "Password updated. Use the new password next time.",
    aboutBody:
      "Company Search helps authenticated users search company registry data, review company records, and manage account settings.",
    termsBody:
      "Use this app only for lawful business lookup and account management. Admin actions should be limited to authorized users.",
    privacyBody:
      "Profile preferences are stored on this device. Authentication is handled by Auth0, and company data is loaded from the connected API.",
  },
};

type Language = keyof typeof copy;

const languages: Language[] = [
  "English",
  "Norwegian",
  "Urdu",
  "Arabic",
];

export default function SettingsPage() {
  const router = useRouter();

  const [darkMode, setDarkMode] =
    useState(false);
  const [notifications, setNotifications] =
    useState(true);
  const [analytics, setAnalytics] =
    useState(true);
  const [selectedLanguage, setSelectedLanguage] =
    useState<Language>("English");

  const [languageModal, setLanguageModal] =
    useState(false);
  const [aboutModal, setAboutModal] =
    useState(false);
  const [termsModal, setTermsModal] =
    useState(false);
  const [privacyModal, setPrivacyModal] =
    useState(false);
  const [passwordModal, setPasswordModal] =
    useState(false);

  const [oldPassword, setOldPassword] =
    useState("");
  const [newPassword, setNewPassword] =
    useState("");
  const [showOldPassword, setShowOldPassword] =
    useState(false);
  const [showNewPassword, setShowNewPassword] =
    useState(false);
  const [passwordMessage, setPasswordMessage] =
    useState("");
  const [passwordSaved, setPasswordSaved] =
    useState(false);

  const text = copy[selectedLanguage];

  const colors = {
    page: darkMode ? "#111827" : "#f3f4f6",
    card: darkMode ? "#1f2937" : "white",
    text: darkMode ? "white" : "#111827",
    muted: darkMode ? "#d1d5db" : "#6b7280",
    border: darkMode ? "#374151" : "#e5e7eb",
    input: darkMode ? "#111827" : "#f9fafb",
  };

  useEffect(() => {
    const loadSettings = async () => {
      const savedDark =
        await getStoredItem("dark_mode");
      const savedNotifications =
        await getStoredItem("notifications");
      const savedAnalytics =
        await getStoredItem("analytics");
      const savedLanguage =
        await getStoredItem("language");

      setDarkMode(savedDark === "true");

      if (savedNotifications) {
        setNotifications(
          savedNotifications === "true"
        );
      }

      if (savedAnalytics) {
        setAnalytics(savedAnalytics === "true");
      }

      if (
        languages.includes(
          savedLanguage as Language
        )
      ) {
        setSelectedLanguage(
          savedLanguage as Language
        );
      }
    };

    loadSettings();
  }, []);

  const setBooleanSetting = async (
    key: string,
    value: boolean,
    setter: (value: boolean) => void
  ) => {
    setter(value);
    await setStoredItem(
      key,
      value.toString()
    );
  };

  const changeLanguage = async (
    language: Language
  ) => {
    setSelectedLanguage(language);
    await setStoredItem("language", language);
    setLanguageModal(false);
  };

  const changePassword = async () => {
    setPasswordMessage("");
    setPasswordSaved(false);

    const currentPassword =
      (await getStoredItem(
        "profile_password"
      )) || "123456";

    if (oldPassword !== currentPassword) {
      setPasswordMessage(
        "Old password is incorrect."
      );
      return;
    }

    if (newPassword.length < 6) {
      setPasswordMessage(
        "New password must be at least 6 characters."
      );
      return;
    }

    await setStoredItem(
      "profile_password",
      newPassword
    );

    setOldPassword("");
    setNewPassword("");
    setPasswordSaved(true);
    setPasswordMessage(text.passwordSuccess);
  };

  const SettingRow = ({
    label,
    onPress,
  }: {
    label: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingVertical: 18,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <Text
        style={{
          fontSize: 16,
          color: colors.text,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const Sheet = ({
    visible,
    title,
    onClose,
    children,
  }: {
    visible: boolean;
    title: string;
    onClose: () => void;
    children: ReactNode;
  }) => (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
    >
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "rgba(0,0,0,0.5)",
          padding: 18,
        }}
      >
        <View
          style={{
            width: "100%",
            maxWidth: 420,
            maxHeight: "72%",
            backgroundColor: colors.card,
            borderRadius: 16,
            padding: 18,
          }}
        >
          <TouchableOpacity onPress={onClose}>
            <Text
              style={{
                color: "#2563eb",
                marginBottom: 12,
                fontWeight: "700",
              }}
            >
              {text.close}
            </Text>
          </TouchableOpacity>

          <Text
            style={{
              fontSize: 22,
              fontWeight: "bold",
              marginBottom: 14,
              color: colors.text,
            }}
          >
            {title}
          </Text>

          <ScrollView
            contentContainerStyle={{
              paddingBottom: 4,
            }}
          >
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <ScrollView
      style={{
        flex: 1,
        backgroundColor: colors.page,
      }}
      contentContainerStyle={{
        padding: 20,
      }}
    >
      <TouchableOpacity
        onPress={() => router.back()}
        style={{ marginBottom: 20 }}
      >
        <Text
          style={{
            color: "#2563eb",
            fontSize: 16,
            fontWeight: "600",
          }}
        >
          {text.back}
        </Text>
      </TouchableOpacity>

      <Text
        style={{
          fontSize: 34,
          fontWeight: "bold",
          marginBottom: 24,
          color: colors.text,
        }}
      >
        {text.title}
      </Text>

      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 20,
          paddingHorizontal: 20,
        }}
      >
        <View
          style={{
            paddingVertical: 18,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: colors.text,
            }}
          >
            {text.darkMode}
          </Text>
          <Switch
            value={darkMode}
            onValueChange={(value) =>
              setBooleanSetting(
                "dark_mode",
                value,
                setDarkMode
              )
            }
          />
        </View>

        <View
          style={{
            paddingVertical: 18,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: colors.text,
            }}
          >
            {text.notifications}
          </Text>
          <Switch
            value={notifications}
            onValueChange={(value) =>
              setBooleanSetting(
                "notifications",
                value,
                setNotifications
              )
            }
          />
        </View>

        <View
          style={{
            paddingVertical: 18,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: colors.text,
            }}
          >
            {text.analytics}
          </Text>
          <Switch
            value={analytics}
            onValueChange={(value) =>
              setBooleanSetting(
                "analytics",
                value,
                setAnalytics
              )
            }
          />
        </View>

        <SettingRow
          label={text.changePassword}
          onPress={() => {
            setPasswordMessage("");
            setPasswordSaved(false);
            setPasswordModal(true);
          }}
        />
        <SettingRow
          label={`${text.language} (${selectedLanguage})`}
          onPress={() => setLanguageModal(true)}
        />
        <SettingRow
          label={text.about}
          onPress={() => setAboutModal(true)}
        />
        <SettingRow
          label={text.terms}
          onPress={() => setTermsModal(true)}
        />
        <SettingRow
          label={text.privacy}
          onPress={() => setPrivacyModal(true)}
        />
      </View>

      <Sheet
        visible={passwordModal}
        title={text.changePassword}
        onClose={() => setPasswordModal(false)}
      >
        <Text
          style={{
            color: colors.muted,
            marginBottom: 12,
            lineHeight: 20,
          }}
        >
          {text.passwordHint}
        </Text>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.input,
            borderRadius: 10,
            paddingHorizontal: 12,
            marginBottom: 12,
          }}
        >
          <TextInput
            secureTextEntry={!showOldPassword}
            value={oldPassword}
            onChangeText={setOldPassword}
            placeholder={text.oldPassword}
            placeholderTextColor="#9ca3af"
            style={{
              flex: 1,
              color: colors.text,
              paddingVertical: 14,
            }}
          />
          <TouchableOpacity
            onPress={() =>
              setShowOldPassword(
                !showOldPassword
              )
            }
          >
            <Ionicons
              name={
                showOldPassword
                  ? "eye-off"
                  : "eye"
              }
              size={22}
              color="#6b7280"
            />
          </TouchableOpacity>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.input,
            borderRadius: 10,
            paddingHorizontal: 12,
            marginBottom: 12,
          }}
        >
          <TextInput
            secureTextEntry={!showNewPassword}
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder={text.newPassword}
            placeholderTextColor="#9ca3af"
            style={{
              flex: 1,
              color: colors.text,
              paddingVertical: 14,
            }}
          />
          <TouchableOpacity
            onPress={() =>
              setShowNewPassword(
                !showNewPassword
              )
            }
          >
            <Ionicons
              name={
                showNewPassword
                  ? "eye-off"
                  : "eye"
              }
              size={22}
              color="#6b7280"
            />
          </TouchableOpacity>
        </View>

        {passwordMessage ? (
          <Text
            style={{
              color: passwordSaved
                ? "#16a34a"
                : "#dc2626",
              marginBottom: 12,
            }}
          >
            {passwordMessage}
          </Text>
        ) : null}

        <TouchableOpacity
          onPress={changePassword}
          style={{
            backgroundColor: "#2563eb",
            padding: 15,
            borderRadius: 10,
          }}
        >
          <Text
            style={{
              color: "white",
              textAlign: "center",
              fontWeight: "700",
            }}
          >
            {text.savePassword}
          </Text>
        </TouchableOpacity>
      </Sheet>

      <Sheet
        visible={languageModal}
        title={text.selectLanguage}
        onClose={() => setLanguageModal(false)}
      >
        {languages.map((language) => (
          <TouchableOpacity
            key={language}
            onPress={() =>
              changeLanguage(language)
            }
            style={{
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <Text
              style={{
                fontSize: 16,
                color:
                  selectedLanguage === language
                    ? "#2563eb"
                    : colors.text,
                fontWeight:
                  selectedLanguage === language
                    ? "700"
                    : "400",
              }}
            >
              {language}
            </Text>
          </TouchableOpacity>
        ))}
      </Sheet>

      <Sheet
        visible={aboutModal}
        title={text.about}
        onClose={() => setAboutModal(false)}
      >
        <Text
          style={{
            color: colors.text,
            lineHeight: 22,
          }}
        >
          {text.aboutBody}
        </Text>
      </Sheet>

      <Sheet
        visible={termsModal}
        title={text.terms}
        onClose={() => setTermsModal(false)}
      >
        <Text
          style={{
            color: colors.text,
            lineHeight: 22,
          }}
        >
          {text.termsBody}
        </Text>
      </Sheet>

      <Sheet
        visible={privacyModal}
        title={text.privacy}
        onClose={() => setPrivacyModal(false)}
      >
        <Text
          style={{
            color: colors.text,
            lineHeight: 22,
          }}
        >
          {text.privacyBody}
        </Text>
      </Sheet>
    </ScrollView>
  );
}
