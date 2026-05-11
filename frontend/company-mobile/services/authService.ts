import * as AuthSession from "expo-auth-session";

import * as WebBrowser from "expo-web-browser";

import { authConfig } from "./authConfig";
import { setStoredItem } from "./storage";

// IMPORTANT
WebBrowser.maybeCompleteAuthSession();

const discovery = {
  authorizationEndpoint: `https://${authConfig.domain}/authorize`,
};

const redirectUri =
  AuthSession.makeRedirectUri({
    scheme: "companymobile",
  });

console.log(
  "AUTH0 REDIRECT URI:",
  redirectUri
);

// =========================
// SAVE TOKEN
// =========================

async function saveToken(
  token: string
) {
  await setStoredItem(
    "access_token",
    token
  );
}

// =========================
// GENERIC AUTH FUNCTION
// =========================

async function authenticate(
  extraParams?: any
) {
  const request =
    new AuthSession.AuthRequest({
      clientId:
        authConfig.clientId,

      redirectUri,

      responseType: "token",

      scopes: [
        "openid",
        "profile",
        "email",
      ],

      extraParams: {
        audience:
          authConfig.audience,

        ...extraParams,
      },
    });

  const result =
    await request.promptAsync(
      discovery,
      {
        // IMPORTANT
        windowFeatures: {
          width: 500,
          height: 700,
        },

        // THIS FIXES POPUP ISSUE
        preferEphemeralSession:
          false,
      }
    );

  if (
    result.type === "success" &&
    result.params.access_token
  ) {
    await saveToken(
      result.params.access_token
    );

    return result.params.access_token;
  }

  return null;
}

// =========================
// LOGIN
// =========================

export async function login() {
  return authenticate();
}

// =========================
// GOOGLE LOGIN
// =========================

export async function loginWithGoogle() {
  return authenticate({
    connection:
      "google-oauth2",
  });
}

// =========================
// SIGNUP
// =========================

export async function signup() {
  return authenticate({
    screen_hint: "signup",
  });
}
