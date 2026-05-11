import axios from "axios";

import { getStoredItem } from "./storage";

export const API_URL =
  "http://192.168.100.5:5172";

// =========================
// GET TOKEN (WEB + MOBILE)
// =========================

async function getToken() {
  return await getStoredItem(
    "access_token"
  );
}

// =========================
// SEARCH COMPANIES
// =========================

export async function searchCompanies(
  query: string
) {
  const token = await getToken();

  console.log("TOKEN USED:", token);

  if (!token) {
    throw new Error(
      "No token found. Please login."
    );
  }

  const response = await axios.get(
    `${API_URL}/api/companies?query=${encodeURIComponent(
      query
    )}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  console.log(
    "API RESPONSE:",
    response.data
  );

  return response.data;
}

// =========================
// COMPANY DETAILS
// =========================

export async function getCompanyDetails(
  orgnr: string
) {
  const token = await getToken();

  if (!token) {
    throw new Error(
      "No token found."
    );
  }

  const response = await axios.get(
    `${API_URL}/api/companies/${encodeURIComponent(
      orgnr
    )}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

// =========================
// GET USERS
// =========================

export async function getUsers() {
  const token = await getToken();

  if (!token) {
    throw new Error(
      "No token found."
    );
  }

  const response = await axios.get(
    `${API_URL}/api/users`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

// =========================
// CREATE USER
// =========================

export async function createUser(
  user: any
) {
  const token = await getToken();

  if (!token) {
    throw new Error(
      "No token found."
    );
  }

  const response = await axios.post(
    `${API_URL}/api/users`,
    user,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

// =========================
// UPDATE USER
// =========================

export async function updateUser(
  id: number,
  user: any
) {
  const token = await getToken();

  if (!token) {
    throw new Error(
      "No token found."
    );
  }

  await axios.put(
    `${API_URL}/api/users/${id}`,
    user,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return user;
}

// =========================
// DELETE USER
// =========================

export async function deleteUser(
  id: number
) {
  const token = await getToken();

  if (!token) {
    throw new Error(
      "No token found."
    );
  }

  const response = await axios.delete(
    `${API_URL}/api/users/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
}

// =========================
// API MONITORING
// =========================

export async function pingApi() {
  const response = await axios.get(
    `${API_URL}/api/ping/public`
  );

  return response.data;
}
