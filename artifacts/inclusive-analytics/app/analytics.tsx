import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import { SimpleLineChart } from "@/components/SimpleLineChart";

function getTrend(history: { value: number }[]): "upward" | "stable" | "downward" {
  if (history.length < 3) return "stable";
  const recent = history.slice(-3);
  const first = recent[0].value;
  const last = recent[recent.length - 1].value;
  const delta = last - first;
  if (delta > 0.05) return "upward";
  if (delta < -0.05) return "downward";
  return "stable";
}

function TrendBadge({ trend }: { trend: "upward" | "stable" | "downward" }) {
  const colors = useColors();
  const config = {
    upward: { icon: "trending-up" as const, color: colors.success, label: "Upward Trend" },
    stable: { icon: "remove" as const, color: colors.warning, label: "Stable" },
    downward: { icon: "trending-down" as const, color: colors.danger, label: "Needs Attention" },
  }[trend];

  return (
    <View style={[styles.trendBadge, { backgroundColor: config.color + "18", borderColor: config.color + "40" }]}>
      <Ionicons name={config.icon} size={14} color={config.color} />
      <Text style={[styles.trendText, { color: config.color }]}>{config.label}</Text>
    </View>
  );
}

export default function AnalyticsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { selectedStudent } = useApp();

  if (!selectedStudent) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>No student data</Text>
      </View>
    );
  }

  const months = selectedStudent.history.map((h) =>
    new Date(h.date).toLocaleString("default", { month: "short" })
  );

  const academicData = selectedStudent.history.map((h, i) => ({ label: months[i], value: h.academic }));
  const participationData = selectedStudent.history.map((h, i) => ({ label: months[i], value: h.participation }));
  const socialData = selectedStudent.history.map((h, i) => ({ label: months[i], value: h.social }));
  const commData = selectedStudent.history.map((h, i) => ({ label: months[i], value: h.communication }));
  const independenceData = selectedStudent.history.map((h, i) => ({ label: months[i], value: h.independence }));

  const academicTrend = getTrend(academicData);
  const participationTrend = getTrend(participationData);
  const socialTrend = getTrend(socialData);

  const charts = [
    { title: "Academic Development", data: academicData, color: "#1a6eb5", trend: academicTrend },
    { title: "Participation Index", data: participationData, color: "#00b4a2", trend: participationTrend },
    { title: "Social Adaptation", data: socialData, color: "#f4a261", trend: socialTrend },
    { title: "Communication Activity", data: commData, color: "#9b5de5", trend: getTrend(commData) },
    { title: "Independence", data: independenceData, color: "#2dc653", trend: getTrend(independenceData) },
  ];

  const topPadding = Platform.OS === "web" ? insets.top + 67 : insets.top;

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={{
        paddingTop: topPadding,
        paddingBottom: insets.bottom + 20 + (Platform.OS === "web" ? 34 : 0),
        paddingHorizontal: 18,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Analytics Dashboard</Text>
        <View style={{ width: 36 }} />
      </View>

      <View
        style={[
          styles.studentBanner,
          { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
        ]}
      >
        <Ionicons name="person-circle-outline" size={22} color={colors.primary} />
        <Text style={[styles.studentName, { color: colors.foreground }]}>
          {selectedStudent.name}
        </Text>
        <Text style={[styles.studentSub, { color: colors.mutedForeground }]}>
          {selectedStudent.history.length} months of data
        </Text>
      </View>

      {charts.map((chart) => (
        <View key={chart.title} style={styles.chartSection}>
          <View style={styles.chartHeader}>
            <Text style={[styles.chartTitle, { color: colors.foreground }]}>
              {chart.title}
            </Text>
            <TrendBadge trend={chart.trend} />
          </View>
          <View
            style={[
              styles.chartCard,
              { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
            ]}
          >
            <SimpleLineChart data={chart.data} color={chart.color} height={130} />
          </View>
        </View>
      ))}

      <View
        style={[
          styles.predictionCard,
          { backgroundColor: colors.primary + "12", borderRadius: colors.radius, borderColor: colors.primary + "30" },
        ]}
      >
        <View style={styles.predictionHeader}>
          <Ionicons name="telescope-outline" size={20} color={colors.primary} />
          <Text style={[styles.predictionTitle, { color: colors.primary }]}>
            Predicted Trend
          </Text>
        </View>
        <Text style={[styles.predictionText, { color: colors.foreground }]}>
          Based on the last 3 months of data, {selectedStudent.name.split(" ")[0]}'s overall
          development trajectory is{" "}
          <Text style={{ fontFamily: "Inter_700Bold", color: academicTrend === "upward" ? colors.success : academicTrend === "downward" ? colors.danger : colors.warning }}>
            {academicTrend}
          </Text>
          . Academic scores show the strongest growth at{" "}
          {(
            ((selectedStudent.academic - selectedStudent.history[0].academic) / selectedStudent.history[0].academic) *
            100
          ).toFixed(0)}
          % improvement since October.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    marginTop: 8,
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  pageTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  studentBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  studentName: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold" },
  studentSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  chartSection: { marginBottom: 18 },
  chartHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  chartTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  trendBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  trendText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  chartCard: {
    padding: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    overflow: "hidden",
  },
  predictionCard: {
    padding: 16,
    borderWidth: 1,
    marginBottom: 10,
    gap: 10,
  },
  predictionHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  predictionTitle: { fontSize: 15, fontFamily: "Inter_700Bold" },
  predictionText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
});
