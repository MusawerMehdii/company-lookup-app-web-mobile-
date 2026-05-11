import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  Alert,
  Image,
  Modal,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import {
  getStoredItem,
  removeStoredItem,
  setStoredItem,
} from "@/services/storage";

export default function ProfilePage() {
  const router = useRouter();

  const [darkMode, setDarkMode] =
    useState(false);

  const [profileImage, setProfileImage] =
    useState("https://i.pravatar.cc/300");

  const [name, setName] =
    useState("Company User");

  const [email, setEmail] =
    useState("user@example.com");

  const [draftName, setDraftName] =
    useState("Company User");

  const [draftEmail, setDraftEmail] =
    useState("user@example.com");

  const [notifications, setNotifications] =
    useState(true);

  const [privacyMode, setPrivacyMode] =
    useState(false);

  const [twoFactor, setTwoFactor] =
    useState(false);

  const [googleConnected, setGoogleConnected] =
    useState(false);

  const [auth0Connected, setAuth0Connected] =
    useState(true);

  const [editModal, setEditModal] =
    useState(false);

  const [securityModal, setSecurityModal] =
    useState(false);

  const [passwordModal, setPasswordModal] =
    useState(false);

  const [activityModal, setActivityModal] =
    useState(false);

  const [connectedModal, setConnectedModal] =
    useState(false);

  const [newPassword, setNewPassword] =
    useState("");

  const [oldPassword, setOldPassword] =
    useState("");

  const [showOldPassword, setShowOldPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const colors = {
    page: darkMode ? "#111827" : "#f3f4f6",
    card: darkMode ? "#1f2937" : "white",
    text: darkMode ? "white" : "#111827",
    muted: darkMode ? "#d1d5db" : "#6b7280",
    border: darkMode ? "#374151" : "#f3f4f6",
  };

  const loadProfile = async () => {
    const savedDark =
      await getStoredItem("dark_mode");
    const savedImage =
      await getStoredItem("profile_image");
    const savedName =
      await getStoredItem("profile_name");
    const savedEmail =
      await getStoredItem("user_email");
    const savedNotifications =
      await getStoredItem("profile_notifications");
    const savedPrivacy =
      await getStoredItem("privacy_mode");
    const savedTwoFactor =
      await getStoredItem("two_factor");
    const savedGoogle =
      await getStoredItem("google_connected");
    const savedAuth0 =
      await getStoredItem("auth0_connected");

    setDarkMode(savedDark === "true");

    if (savedImage) setProfileImage(savedImage);
    if (savedName) setName(savedName);
    if (savedEmail) setEmail(savedEmail);

    if (savedNotifications) {
      setNotifications(
        savedNotifications === "true"
      );
    }

    if (savedPrivacy) {
      setPrivacyMode(savedPrivacy === "true");
    }

    if (savedTwoFactor) {
      setTwoFactor(savedTwoFactor === "true");
    }

    if (savedGoogle) {
      setGoogleConnected(
        savedGoogle === "true"
      );
    }

    if (savedAuth0) {
      setAuth0Connected(savedAuth0 === "true");
    }
  };

  useEffect(() => {
    loadProfile();
    const interval = setInterval(
      loadProfile,
      1000
    );

    return () =>
      clearInterval(interval);
  }, []);

  const pickImage = async () => {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission Required");
      return;
    }

    const result =
      await ImagePicker.launchImageLibraryAsync({
        mediaTypes:
          ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

    if (!result.canceled) {
      const uri = result.assets[0].uri;

      setProfileImage(uri);
      await setStoredItem(
        "profile_image",
        uri
      );
    }
  };

  const saveProfile = async () => {
    const cleanName = draftName.trim();
    const cleanEmail =
      draftEmail.trim().toLowerCase();

    if (!cleanName || !cleanEmail) {
      Alert.alert(
        "Missing details",
        "Name and email are required."
      );
      return;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        cleanEmail
      )
    ) {
      Alert.alert(
        "Invalid email",
        "Please enter a valid email address."
      );
      return;
    }

    setName(cleanName);
    setEmail(cleanEmail);

    await setStoredItem(
      "profile_name",
      cleanName
    );
    await setStoredItem(
      "user_email",
      cleanEmail
    );

    Alert.alert(
      "Success",
      "Profile updated successfully"
    );
    setEditModal(false);
  };

  const changePassword = async () => {
    const currentPassword =
      (await getStoredItem(
        "profile_password"
      )) || "123456";

    if (oldPassword !== currentPassword) {
      Alert.alert(
        "Incorrect Password",
        "Old password is incorrect"
      );
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert(
        "Weak Password",
        "Password must be at least 6 characters"
      );
      return;
    }

    await setStoredItem(
      "profile_password",
      newPassword
    );
    await removeStoredItem("access_token");

    setOldPassword("");
    setNewPassword("");
    setPasswordModal(false);
    setSecurityModal(false);

    Alert.alert(
      "Password Changed",
      "Please login again"
    );
    router.replace("/");
  };

  const toggleStored = async (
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

  const RowButton = ({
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

  const openEditProfile = () => {
    setDraftName(name);
    setDraftEmail(email);
    setEditModal(true);
  };

  const AppModal = ({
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
      animationType="slide"
    >
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          backgroundColor: "rgba(0,0,0,0.5)",
          padding: 18,
        }}
      >
        <ScrollView
          style={{
            maxHeight: "86%",
            backgroundColor: colors.card,
            borderRadius: 20,
          }}
          contentContainerStyle={{
            padding: 22,
          }}
        >
          <TouchableOpacity onPress={onClose}>
            <Text
              style={{
                color: "#2563eb",
                marginBottom: 18,
                fontWeight: "700",
              }}
            >
              Close
            </Text>
          </TouchableOpacity>

          <Text
            style={{
              fontSize: 24,
              fontWeight: "bold",
              color: colors.text,
              marginBottom: 18,
            }}
          >
            {title}
          </Text>

          {children}
        </ScrollView>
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
          Back
        </Text>
      </TouchableOpacity>

      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 20,
          padding: 24,
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <TouchableOpacity onPress={pickImage}>
          <Image
            source={{ uri: profileImage }}
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              marginBottom: 14,
            }}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={pickImage}>
          <Text
            style={{
              color: "#2563eb",
              marginBottom: 20,
              fontWeight: "600",
            }}
          >
            Change Profile Picture
          </Text>
        </TouchableOpacity>

        <Text
          style={{
            fontSize: 30,
            fontWeight: "bold",
            color: colors.text,
            textAlign: "center",
          }}
        >
          {name}
        </Text>

        <Text
          style={{
            color: colors.muted,
            marginTop: 8,
            fontSize: 16,
            textAlign: "center",
          }}
        >
          {email}
        </Text>
      </View>

      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 20,
          paddingHorizontal: 20,
          marginBottom: 24,
        }}
      >
        <Text
          style={{
            fontSize: 24,
            fontWeight: "700",
            marginTop: 20,
            marginBottom: 4,
            color: colors.text,
          }}
        >
          Account
        </Text>

        <RowButton
          label="Edit Profile"
          onPress={openEditProfile}
        />
        <RowButton
          label="Security"
          onPress={() => setSecurityModal(true)}
        />

        <View
          style={{
            paddingVertical: 18,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: colors.text,
            }}
          >
            Notifications
          </Text>
          <Switch
            value={notifications}
            onValueChange={(value) =>
              toggleStored(
                "profile_notifications",
                value,
                setNotifications
              )
            }
          />
        </View>

        <RowButton
          label="Connected Accounts"
          onPress={() =>
            setConnectedModal(true)
          }
        />

        <View
          style={{
            paddingVertical: 18,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontSize: 16,
              color: colors.text,
            }}
          >
            Privacy Mode
          </Text>
          <Switch
            value={privacyMode}
            onValueChange={(value) =>
              toggleStored(
                "privacy_mode",
                value,
                setPrivacyMode
              )
            }
          />
        </View>
      </View>

      <AppModal
        visible={editModal}
        title="Edit Profile"
        onClose={() => setEditModal(false)}
      >
        <Text
          style={{
            color: colors.muted,
            marginBottom: 6,
            fontWeight: "600",
          }}
        >
          Current email
        </Text>
        <Text
          style={{
            color: colors.text,
            marginBottom: 16,
          }}
        >
          {email}
        </Text>

        <TextInput
          value={draftName}
          onChangeText={setDraftName}
          placeholder="Name"
          placeholderTextColor="#9ca3af"
          style={{
            backgroundColor: colors.page,
            color: colors.text,
            borderRadius: 10,
            padding: 14,
            marginBottom: 12,
          }}
        />
        <TextInput
          value={draftEmail}
          onChangeText={setDraftEmail}
          placeholder="Email"
          placeholderTextColor="#9ca3af"
          autoCapitalize="none"
          keyboardType="email-address"
          style={{
            backgroundColor: colors.page,
            color: colors.text,
            borderRadius: 10,
            padding: 14,
            marginBottom: 18,
          }}
        />
        <TouchableOpacity
          onPress={saveProfile}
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
            Save Profile
          </Text>
        </TouchableOpacity>
      </AppModal>

      <AppModal
        visible={securityModal}
        title="Security"
        onClose={() => setSecurityModal(false)}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 16,
            }}
          >
            Two-factor authentication
          </Text>
          <Switch
            value={twoFactor}
            onValueChange={(value) =>
              toggleStored(
                "two_factor",
                value,
                setTwoFactor
              )
            }
          />
        </View>

        <TouchableOpacity
          onPress={() => setPasswordModal(true)}
          style={{
            backgroundColor: "#2563eb",
            padding: 14,
            borderRadius: 10,
            marginBottom: 12,
          }}
        >
          <Text
            style={{
              color: "white",
              textAlign: "center",
              fontWeight: "700",
            }}
          >
            Change Password
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActivityModal(true)}
          style={{
            backgroundColor: colors.page,
            padding: 14,
            borderRadius: 10,
          }}
        >
          <Text
            style={{
              color: colors.text,
              textAlign: "center",
              fontWeight: "700",
            }}
          >
            View Recent Activity
          </Text>
        </TouchableOpacity>
      </AppModal>

      <AppModal
        visible={passwordModal}
        title="Change Password"
        onClose={() => setPasswordModal(false)}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.page,
            borderRadius: 10,
            paddingHorizontal: 12,
            marginBottom: 12,
          }}
        >
          <TextInput
            secureTextEntry={!showOldPassword}
            value={oldPassword}
            onChangeText={setOldPassword}
            placeholder="Old Password"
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
            backgroundColor: colors.page,
            borderRadius: 10,
            paddingHorizontal: 12,
            marginBottom: 18,
          }}
        >
          <TextInput
            secureTextEntry={!showNewPassword}
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="New Password"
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
            Save Password
          </Text>
        </TouchableOpacity>
      </AppModal>

      <AppModal
        visible={activityModal}
        title="Recent Activity"
        onClose={() => setActivityModal(false)}
      >
        {[
          "Logged in with Auth0",
          "Viewed company search",
          twoFactor
            ? "Two-factor is enabled"
            : "Two-factor is disabled",
        ].map((item) => (
          <Text
            key={item}
            style={{
              color: colors.text,
              paddingVertical: 10,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            {item}
          </Text>
        ))}
      </AppModal>

      <AppModal
        visible={connectedModal}
        title="Connected Accounts"
        onClose={() =>
          setConnectedModal(false)
        }
      >
        {[
          {
            label: "Auth0",
            value: auth0Connected,
            setter: setAuth0Connected,
            key: "auth0_connected",
          },
          {
            label: "Google",
            value: googleConnected,
            setter: setGoogleConnected,
            key: "google_connected",
          },
        ].map((account) => (
          <View
            key={account.label}
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <Text
              style={{
                color: colors.text,
                fontSize: 16,
              }}
            >
              {account.label}
            </Text>
            <Switch
              value={account.value}
              onValueChange={(value) =>
                toggleStored(
                  account.key,
                  value,
                  account.setter
                )
              }
            />
          </View>
        ))}
      </AppModal>
    </ScrollView>
  );
}
