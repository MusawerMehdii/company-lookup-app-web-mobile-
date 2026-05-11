import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useRouter } from "expo-router";

import {
  createUser,
  deleteUser,
  getUsers,
  pingApi,
  updateUser,
} from "@/services/api";

import {
  getStoredItem,
  getStoredJson,
  setStoredItem,
  setStoredJson,
} from "@/services/storage";

type AdminPanel =
  | "users"
  | "delete"
  | "analytics"
  | "reports"
  | "permissions"
  | "audit"
  | "monitoring"
  | null;

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export default function AdminPage() {
  const router = useRouter();

  const [darkMode, setDarkMode] =
    useState(false);

  const [users, setUsers] =
    useState<User[]>([]);

  const [activePanel, setActivePanel] =
    useState<AdminPanel>(null);

  const [loading, setLoading] =
    useState(false);

  const [apiStatus, setApiStatus] =
    useState("Not checked");

  const [newUser, setNewUser] =
    useState({
      name: "",
      email: "",
      role: "User",
    });

  const [analytics, setAnalytics] =
    useState({
      searches: "0",
      reports: 0,
      notifications: 0,
    });

  const [reports, setReports] =
    useState<any[]>([]);

  const [auditLogs, setAuditLogs] =
    useState<string[]>([]);

  const [isAdmin, setIsAdmin] =
    useState(false);

  const colors = {
    page: darkMode ? "#111827" : "#f3f4f6",
    card: darkMode ? "#1f2937" : "white",
    text: darkMode ? "white" : "#111827",
    muted: darkMode ? "#d1d5db" : "#6b7280",
    border: darkMode ? "#374151" : "#e5e7eb",
  };

  const logAction = async (message: string) => {
    const nextLogs = [
      `${new Date().toLocaleString()}: ${message}`,
      ...auditLogs,
    ].slice(0, 20);

    setAuditLogs(nextLogs);
    await setStoredJson("audit_logs", nextLogs);
  };

  const loadUsers = async () => {
    setLoading(true);

    try {
      const data = await getUsers();
      setUsers(data);
    } catch (error: any) {
      Alert.alert(
        "Users unavailable",
        error.message || "Could not load users."
      );
    } finally {
      setLoading(false);
    }
  };

  const loadDashboard = async () => {
    const savedDark =
      await getStoredItem("dark_mode");

    const savedAdmin =
      await getStoredItem("is_admin");

    const searchCount =
      await getStoredItem("search_count");

    const savedNotifications =
      await getStoredJson<any[]>(
        "notifications_data",
        []
      );

    const savedReports =
      await getStoredJson<any[]>(
        "company_reports",
        []
      );

    const savedLogs =
      await getStoredJson<string[]>(
        "audit_logs",
        []
      );

    setDarkMode(savedDark === "true");
    setIsAdmin(savedAdmin === "true");
    setReports(savedReports);
    setAuditLogs(savedLogs);
    setAnalytics({
      searches: searchCount || "0",
      reports: savedReports.length,
      notifications:
        savedNotifications.length,
    });
  };

  useEffect(() => {
    loadDashboard();
    loadUsers();
  }, []);

  const openPanel = async (
    panel: AdminPanel
  ) => {
    setActivePanel(panel);
    await loadDashboard();

    if (
      panel === "users" ||
      panel === "delete"
    ) {
      await loadUsers();
    }
  };

  const handleCreateUser = async () => {
    if (
      !newUser.name.trim() ||
      !newUser.email.trim()
    ) {
      Alert.alert(
        "Missing details",
        "Name and email are required."
      );
      return;
    }

    setLoading(true);

    try {
      await createUser(newUser);
      setNewUser({
        name: "",
        email: "",
        role: "User",
      });
      await loadUsers();
      await logAction(
        `Created user ${newUser.email}`
      );
      Alert.alert("User created");
    } catch (error: any) {
      Alert.alert(
        "Create failed",
        error.message || "Could not create user."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (
    user: User,
    role: string
  ) => {
    const updated = {
      ...user,
      role,
    };

    setLoading(true);

    try {
      await updateUser(user.id, updated);
      await loadUsers();
      await logAction(
        `Changed ${user.email} role to ${role}`
      );
    } catch (error: any) {
      Alert.alert(
        "Update failed",
        error.message || "Could not update user."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (
    user: User
  ) => {
    setLoading(true);

    try {
      await deleteUser(user.id);
      await loadUsers();
      await logAction(
        `Deleted user ${user.email}`
      );
      Alert.alert("User deleted");
    } catch (error: any) {
      Alert.alert(
        "Delete failed",
        error.message || "Could not delete user."
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleAdmin = async () => {
    const next = !isAdmin;
    setIsAdmin(next);
    await setStoredItem(
      "is_admin",
      next.toString()
    );
    await logAction(
      next
        ? "Enabled admin access"
        : "Disabled admin access"
    );
  };

  const checkApi = async () => {
    setApiStatus("Checking...");

    try {
      const result = await pingApi();
      setApiStatus(`Online: ${result}`);
      await logAction("Checked API status");
    } catch {
      setApiStatus("Offline or unreachable");
    }
  };

  const StatCard = ({
    title,
    value,
  }: {
    title: string;
    value: string | number;
  }) => (
    <View
      style={{
        flex: 1,
        minWidth: 96,
        backgroundColor: colors.card,
        borderRadius: 14,
        padding: 16,
      }}
    >
      <Text
        style={{
          color: colors.muted,
          fontSize: 13,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          fontSize: 24,
          fontWeight: "bold",
          color: colors.text,
          marginTop: 8,
        }}
      >
        {value}
      </Text>
    </View>
  );

  const ActionButton = ({
    label,
    panel,
  }: {
    label: string;
    panel: AdminPanel;
  }) => (
    <TouchableOpacity
      onPress={() => openPanel(panel)}
      style={{
        paddingVertical: 18,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <Text
        style={{
          fontSize: 17,
          color: colors.text,
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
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

      <Text
        style={{
          fontSize: 32,
          fontWeight: "bold",
          color: colors.text,
          marginBottom: 25,
        }}
      >
        Admin Dashboard
      </Text>

      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <StatCard
          title="Users"
          value={users.length}
        />
        <StatCard
          title="Searches"
          value={analytics.searches}
        />
        <StatCard
          title="Reports"
          value={analytics.reports}
        />
      </View>

      <View
        style={{
          backgroundColor: colors.card,
          borderRadius: 18,
          paddingHorizontal: 18,
        }}
      >
        <ActionButton
          label="Manage Users"
          panel="users"
        />
        <ActionButton
          label="Delete Users"
          panel="delete"
        />
        <ActionButton
          label="Analytics"
          panel="analytics"
        />
        <ActionButton
          label="Company Reports"
          panel="reports"
        />
        <ActionButton
          label="Permissions"
          panel="permissions"
        />
        <ActionButton
          label="Audit Logs"
          panel="audit"
        />
        <ActionButton
          label="API Monitoring"
          panel="monitoring"
        />
      </View>

      <Modal
        visible={activePanel !== null}
        animationType="slide"
        transparent
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.45)",
            justifyContent: "center",
            padding: 18,
          }}
        >
          <ScrollView
            style={{
              maxHeight: "86%",
              backgroundColor: colors.card,
              borderRadius: 18,
            }}
            contentContainerStyle={{
              padding: 20,
            }}
          >
            <TouchableOpacity
              onPress={() => setActivePanel(null)}
            >
              <Text
                style={{
                  color: "#2563eb",
                  fontWeight: "700",
                  marginBottom: 18,
                }}
              >
                Close
              </Text>
            </TouchableOpacity>

            {loading && (
              <ActivityIndicator
                size="large"
                color="#2563eb"
              />
            )}

            {activePanel === "users" && (
              <View>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 24,
                    fontWeight: "bold",
                    marginBottom: 16,
                  }}
                >
                  Manage Users
                </Text>
                <TextInput
                  placeholder="Name"
                  placeholderTextColor="#9ca3af"
                  value={newUser.name}
                  onChangeText={(name) =>
                    setNewUser({
                      ...newUser,
                      name,
                    })
                  }
                  style={{
                    backgroundColor: colors.page,
                    color: colors.text,
                    borderRadius: 10,
                    padding: 14,
                    marginBottom: 10,
                  }}
                />
                <TextInput
                  placeholder="Email"
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={newUser.email}
                  onChangeText={(email) =>
                    setNewUser({
                      ...newUser,
                      email,
                    })
                  }
                  style={{
                    backgroundColor: colors.page,
                    color: colors.text,
                    borderRadius: 10,
                    padding: 14,
                    marginBottom: 10,
                  }}
                />
                <View
                  style={{
                    flexDirection: "row",
                    gap: 8,
                    marginBottom: 14,
                  }}
                >
                  {["User", "Admin"].map(
                    (role) => (
                      <TouchableOpacity
                        key={role}
                        onPress={() =>
                          setNewUser({
                            ...newUser,
                            role,
                          })
                        }
                        style={{
                          flex: 1,
                          backgroundColor:
                            newUser.role === role
                              ? "#2563eb"
                              : colors.page,
                          padding: 12,
                          borderRadius: 10,
                        }}
                      >
                        <Text
                          style={{
                            color:
                              newUser.role === role
                                ? "white"
                                : colors.text,
                            textAlign: "center",
                          }}
                        >
                          {role}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}
                </View>
                <TouchableOpacity
                  onPress={handleCreateUser}
                  style={{
                    backgroundColor: "#16a34a",
                    padding: 14,
                    borderRadius: 10,
                    marginBottom: 18,
                  }}
                >
                  <Text
                    style={{
                      color: "white",
                      textAlign: "center",
                      fontWeight: "700",
                    }}
                  >
                    Add User
                  </Text>
                </TouchableOpacity>

                {users.map((user) => (
                  <View
                    key={user.id}
                    style={{
                      borderTopWidth: 1,
                      borderTopColor: colors.border,
                      paddingVertical: 14,
                    }}
                  >
                    <Text
                      style={{
                        color: colors.text,
                        fontWeight: "700",
                      }}
                    >
                      {user.name}
                    </Text>
                    <Text
                      style={{
                        color: colors.muted,
                        marginBottom: 8,
                      }}
                    >
                      {user.email}
                    </Text>
                    <View
                      style={{
                        flexDirection: "row",
                        gap: 8,
                      }}
                    >
                      {["User", "Admin"].map(
                        (role) => (
                          <TouchableOpacity
                            key={role}
                            onPress={() =>
                              handleRoleChange(
                                user,
                                role
                              )
                            }
                            style={{
                              backgroundColor:
                                user.role === role
                                  ? "#2563eb"
                                  : colors.page,
                              paddingHorizontal: 14,
                              paddingVertical: 8,
                              borderRadius: 8,
                            }}
                          >
                            <Text
                              style={{
                                color:
                                  user.role === role
                                    ? "white"
                                    : colors.text,
                              }}
                            >
                              {role}
                            </Text>
                          </TouchableOpacity>
                        )
                      )}
                    </View>
                  </View>
                ))}
              </View>
            )}

            {activePanel === "delete" && (
              <View>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 24,
                    fontWeight: "bold",
                    marginBottom: 16,
                  }}
                >
                  Delete Users
                </Text>
                {users.map((user) => (
                  <View
                    key={user.id}
                    style={{
                      paddingVertical: 14,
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
                      {user.name}
                    </Text>
                    <Text
                      style={{
                        color: colors.muted,
                        marginBottom: 10,
                      }}
                    >
                      {user.email}
                    </Text>
                    <TouchableOpacity
                      onPress={() =>
                        handleDeleteUser(user)
                      }
                      style={{
                        backgroundColor: "#dc2626",
                        padding: 12,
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
                        Delete
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            {activePanel === "analytics" && (
              <View>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 24,
                    fontWeight: "bold",
                    marginBottom: 16,
                  }}
                >
                  Analytics
                </Text>
                <Text style={{ color: colors.text }}>
                  Searches: {analytics.searches}
                </Text>
                <Text style={{ color: colors.text }}>
                  Notifications:{" "}
                  {analytics.notifications}
                </Text>
                <Text style={{ color: colors.text }}>
                  Reports saved: {analytics.reports}
                </Text>
              </View>
            )}

            {activePanel === "reports" && (
              <View>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 24,
                    fontWeight: "bold",
                    marginBottom: 16,
                  }}
                >
                  Company Reports
                </Text>
                {reports.length === 0 ? (
                  <Text style={{ color: colors.muted }}>
                    No company reports yet.
                  </Text>
                ) : (
                  reports.map((report, index) => (
                    <View
                      key={`${report.orgnr}-${index}`}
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
                        {report.name}
                      </Text>
                      <Text style={{ color: colors.muted }}>
                        {report.orgnr}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            )}

            {activePanel === "permissions" && (
              <View>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 24,
                    fontWeight: "bold",
                    marginBottom: 16,
                  }}
                >
                  Permissions
                </Text>
                <Text
                  style={{
                    color: colors.muted,
                    marginBottom: 12,
                  }}
                >
                  Current device admin access is{" "}
                  {isAdmin ? "enabled" : "disabled"}.
                </Text>
                <TouchableOpacity
                  onPress={toggleAdmin}
                  style={{
                    backgroundColor: isAdmin
                      ? "#dc2626"
                      : "#2563eb",
                    padding: 14,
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
                    {isAdmin
                      ? "Disable Admin"
                      : "Enable Admin"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {activePanel === "audit" && (
              <View>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 24,
                    fontWeight: "bold",
                    marginBottom: 16,
                  }}
                >
                  Audit Logs
                </Text>
                {auditLogs.length === 0 ? (
                  <Text style={{ color: colors.muted }}>
                    No audit activity yet.
                  </Text>
                ) : (
                  auditLogs.map((item, index) => (
                    <Text
                      key={`${item}-${index}`}
                      style={{
                        color: colors.text,
                        paddingVertical: 8,
                        borderBottomWidth: 1,
                        borderBottomColor: colors.border,
                      }}
                    >
                      {item}
                    </Text>
                  ))
                )}
              </View>
            )}

            {activePanel === "monitoring" && (
              <View>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 24,
                    fontWeight: "bold",
                    marginBottom: 16,
                  }}
                >
                  API Monitoring
                </Text>
                <Text
                  style={{
                    color: colors.text,
                    marginBottom: 14,
                  }}
                >
                  {apiStatus}
                </Text>
                <TouchableOpacity
                  onPress={checkApi}
                  style={{
                    backgroundColor: "#2563eb",
                    padding: 14,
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
                    Check API
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}
