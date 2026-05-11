import { useEffect } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
} from "react-native";

import { Video, ResizeMode } from "expo-av";

import { useRouter } from "expo-router";

import {
  login,
  loginWithGoogle,
  signup,
} from "@/services/authService";

import { getStoredItem } from "@/services/storage";

export default function LoginPage() {
  const router = useRouter();

  // =========================
  // WATCH TOKEN
  // =========================

  useEffect(() => {
    const interval =
      setInterval(async () => {
        const token =
          await getStoredItem(
            "access_token"
          );

        if (token) {
          clearInterval(interval);

          router.replace(
            "/home"
          );
        }
      }, 500);

    return () =>
      clearInterval(interval);
  }, [router]);

  // =========================
  // LOGIN
  // =========================

  const handleLogin =
    async () => {
      await login();
    };

  // =========================
  // GOOGLE LOGIN
  // =========================

  const handleGoogleLogin =
    async () => {
      await loginWithGoogle();
    };

  // =========================
  // SIGNUP
  // =========================

  const handleSignup =
    async () => {
      await signup();
    };

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor:
          "#d7deea",
      }}
    >
      <View
        style={{
          flex: 1,

          overflow: "hidden",

          justifyContent:
            "center",

          alignItems: "center",
        }}
      >
        {/* VIDEO */}
        <Video
          source={require("../assets/videos/company-bg.mp4")}
          style={StyleSheet.absoluteFill}
          resizeMode={
            ResizeMode.COVER
          }
          shouldPlay
          isLooping
          isMuted
        />

        {/* OVERLAY */}
        <View
          style={{
            position:
              "absolute",

            width: "100%",

            height: "100%",

            backgroundColor:
              "rgba(255,255,255,0.10)",
          }}
        />

        {/* LOGIN CARD */}
        <View
          style={{
            width: "88%",

            maxWidth: 430,

            backgroundColor:
              "rgba(255,255,255,0.95)",

            borderRadius: 28,

            padding: 34,

            shadowColor: "#000",

            shadowOpacity: 0.14,

            shadowRadius: 18,

            elevation: 12,
          }}
        >
          <Text
            style={{
              fontSize: 40,

              fontWeight:
                "bold",

              textAlign:
                "center",

              color: "#111827",

              marginBottom: 10,
            }}
          >
            Company Search
          </Text>

          <Text
            style={{
              textAlign:
                "center",

              color: "#5b6472",

              fontSize: 16,

              marginBottom: 32,

              lineHeight: 24,
            }}
          >
            Secure Company
            Registry Platform
          </Text>

          {/* AUTH0 BUTTON */}
          <TouchableOpacity
            onPress={
              handleLogin
            }
            style={{
              backgroundColor:
                "#2563eb",

              paddingVertical: 16,

              borderRadius: 14,

              marginBottom: 16,
            }}
          >
            <Text
              style={{
                color: "white",

                textAlign:
                  "center",

                fontWeight:
                  "700",

                fontSize: 16,
              }}
            >
              Login with Auth0
            </Text>
          </TouchableOpacity>

          {/* GOOGLE BUTTON */}
          <TouchableOpacity
            onPress={
              handleGoogleLogin
            }
            style={{
              backgroundColor:
                "white",

              paddingVertical: 16,

              borderRadius: 14,

              borderWidth: 1,

              borderColor:
                "#d1d5db",

              marginBottom: 18,
            }}
          >
            <Text
              style={{
                color: "#111827",

                textAlign:
                  "center",

                fontWeight:
                  "600",

                fontSize: 16,
              }}
            >
              Continue with
              Google
            </Text>
          </TouchableOpacity>

          {/* SIGNUP */}
          <TouchableOpacity
            onPress={
              handleSignup
            }
          >
            <Text
              style={{
                textAlign:
                  "center",

                color: "#2563eb",

                fontWeight:
                  "600",

                fontSize: 15,
              }}
            >
              Create Account
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
