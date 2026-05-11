import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import { getCompanyDetails } from "@/services/api";
import { getStoredItem } from "@/services/storage";

export default function CompanyDetailsPage() {
  const router = useRouter();
  const { orgnr } = useLocalSearchParams<{
    orgnr: string;
  }>();

  const [darkMode, setDarkMode] =
    useState(false);

  const [company, setCompany] =
    useState<any>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const colors = {
    page: darkMode ? "#111827" : "#f3f4f6",
    card: darkMode ? "#1f2937" : "white",
    text: darkMode ? "white" : "#111827",
    muted: darkMode ? "#d1d5db" : "#6b7280",
    border: darkMode ? "#374151" : "#e5e7eb",
  };

  useEffect(() => {
    const loadCompany = async () => {
      const savedDark =
        await getStoredItem("dark_mode");
      setDarkMode(savedDark === "true");

      if (!orgnr) {
        setError(
          "Organization number is missing."
        );
        setLoading(false);
        return;
      }

      try {
        const data =
          await getCompanyDetails(orgnr);
        setCompany(data);
      } catch (err: any) {
        setError(
          err.message ||
            "Could not load company details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCompany();
  }, [orgnr]);

  const DetailRow = ({
    label,
    value,
  }: {
    label: string;
    value?: string | number | null;
  }) => (
    <View
      style={{
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <Text
        style={{
          color: colors.muted,
          marginBottom: 4,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          color: colors.text,
          fontSize: 16,
          fontWeight: "600",
        }}
      >
        {value || "Not available"}
      </Text>
    </View>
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
            fontWeight: "700",
          }}
        >
          Back
        </Text>
      </TouchableOpacity>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#2563eb"
        />
      ) : error ? (
        <Text
          style={{
            color: "#dc2626",
            fontSize: 16,
          }}
        >
          {error}
        </Text>
      ) : (
        <View
          style={{
            backgroundColor: colors.card,
            borderRadius: 18,
            padding: 20,
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 28,
              fontWeight: "bold",
              marginBottom: 8,
            }}
          >
            {company?.navn}
          </Text>
          <Text
            style={{
              color: colors.muted,
              marginBottom: 18,
            }}
          >
            {company?.organisasjonsnummer}
          </Text>

          <DetailRow
            label="Organization form"
            value={company?.organisasjonsform?.beskrivelse}
          />
          <DetailRow
            label="Industry"
            value={company?.naeringskode1?.beskrivelse}
          />
          <DetailRow
            label="Municipality"
            value={
              company?.forretningsadresse?.kommune
            }
          />
          <DetailRow
            label="Postal code"
            value={
              company?.forretningsadresse?.postnummer
            }
          />
          <DetailRow
            label="Registered"
            value={
              company?.registreringsdatoEnhetsregisteret
            }
          />
          <DetailRow
            label="Employees"
            value={company?.antallAnsatte}
          />
        </View>
      )}
    </ScrollView>
  );
}
