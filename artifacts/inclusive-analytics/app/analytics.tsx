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
import { MultiLineChart } from "@/components/MultiLineChart";
import { calculateIAEI } from "@/utils/iaeiCalculator";

function getTrend(values: number[]): "yuqoriga" | "barqaror" | "pastga" {
  if (values.length < 3) return "barqaror";
  const recent = values.slice(-3);
  const delta = recent[recent.length - 1] - recent[0];
  if (delta > 0.05) return "yuqoriga";
  if (delta < -0.05) return "pastga";
  return "barqaror";
}

export default function AnalyticsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { selectedStudent } = useApp();

  if (!selectedStudent) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Ma'lumot yo'q</Text>
      </View>
    );
  }

  const xLabels = selectedStudent.history.map((h) =>
    new Date(h.date).toLocaleString("default", { month: "short" })
  );

  const series = [
    {
      label: "Akademik",
      color: "#1a6eb5",
      data: selectedStudent.history.map((h) => h.academic),
    },
    {
      label: "Ishtirok",
      color: "#00b4a2",
      data: selectedStudent.history.map((h) => h.participation),
    },
    {
      label: "Ijtimoiy",
      color: "#f4a261",
      data: selectedStudent.history.map((h) => h.social),
    },
    {
      label: "Muloqot",
      color: "#9b5de5",
      data: selectedStudent.history.map((h) => h.communication),
    },
    {
      label: "Mustaqillik",
      color: "#2dc653",
      data: selectedStudent.history.map((h) => h.independence),
    },
  ];

  const academicTrend = getTrend(series[0].data);
  const overallTrend = getTrend(
    selectedStudent.history.map((h) =>
      calculateIAEI(h.academic, h.participation, h.social, h.communication, h.independence).value
    )
  );

  const trendConfig = {
    yuqoriga: { icon: "trending-up" as const, color: colors.success, label: "O'sish tendensiyasi" },
    barqaror: { icon: "remove" as const, color: colors.warning, label: "Barqaror" },
    pastga: { icon: "trending-down" as const, color: colors.danger, label: "Pasayish tendensiyasi" },
  };

  const overallConf = trendConfig[overallTrend];

  const firstIAEI = calculateIAEI(
    selectedStudent.history[0].academic,
    selectedStudent.history[0].participation,
    selectedStudent.history[0].social,
    selectedStudent.history[0].communication,
    selectedStudent.history[0].independence
  );
  const lastIAEI = calculateIAEI(
    selectedStudent.academic,
    selectedStudent.participation,
    selectedStudent.social,
    selectedStudent.communication,
    selectedStudent.independence
  );
  const improvementPct = (((lastIAEI.value - firstIAEI.value) / (firstIAEI.value || 0.01)) * 100).toFixed(1);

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
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Tahlil Paneli</Text>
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
          {selectedStudent.history.length} oylik ma'lumot
        </Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            Barcha ko'rsatkichlar dinamikasi
          </Text>
          <View
            style={[
              styles.trendBadge,
              { backgroundColor: overallConf.color + "18", borderColor: overallConf.color + "40" },
            ]}
          >
            <Ionicons name={overallConf.icon} size={13} color={overallConf.color} />
            <Text style={[styles.trendText, { color: overallConf.color }]}>{overallConf.label}</Text>
          </View>
        </View>

        <View
          style={[
            styles.chartCard,
            { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
          ]}
        >
          <MultiLineChart series={series} xLabels={xLabels} height={220} />
        </View>
      </View>

      <View style={styles.statsRow}>
        {series.map((s) => {
          const first = s.data[0];
          const last = s.data[s.data.length - 1];
          const diff = ((last - first) * 100).toFixed(0);
          const isUp = last >= first;
          return (
            <View
              key={s.label}
              style={[
                styles.statCard,
                { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border, borderTopColor: s.color, borderTopWidth: 3 },
              ]}
            >
              <View style={[styles.statDot, { backgroundColor: s.color + "20" }]}>
                <View style={[styles.statDotInner, { backgroundColor: s.color }]} />
              </View>
              <Text style={[styles.statLabel, { color: colors.mutedForeground }]} numberOfLines={2}>
                {s.label}
              </Text>
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {Math.round(last * 100)}%
              </Text>
              <Text style={[styles.statDiff, { color: isUp ? colors.success : colors.danger }]}>
                {isUp ? "+" : ""}{diff}%
              </Text>
            </View>
          );
        })}
      </View>

      <View
        style={[
          styles.predictionCard,
          { backgroundColor: colors.primary + "12", borderRadius: colors.radius, borderColor: colors.primary + "30" },
        ]}
      >
        <View style={styles.predictionHeader}>
          <Ionicons name="telescope-outline" size={20} color={colors.primary} />
          <Text style={[styles.predictionTitle, { color: colors.primary }]}>
            Prognoz va xulosa
          </Text>
        </View>
        <Text style={[styles.predictionText, { color: colors.foreground }]}>
          {selectedStudent.name.split(" ")[0]}ning so'nggi {selectedStudent.history.length} oylik rivojlanish
          yo'nalishi{" "}
          <Text
            style={{
              fontFamily: "Inter_700Bold",
              color: overallTrend === "yuqoriga" ? colors.success : overallTrend === "pastga" ? colors.danger : colors.warning,
            }}
          >
            {overallTrend}
          </Text>{" "}
          bo'lib, umumiy IFSI ko'rsatkichi{" "}
          <Text style={{ fontFamily: "Inter_700Bold" }}>
            {Number(improvementPct) >= 0 ? "+" : ""}{improvementPct}%
          </Text>{" "}
          o'zgardi. Akademik rivojlanish sohasi eng kuchli o'sishni ko'rsatmoqda.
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
  section: { marginBottom: 18 },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    flexWrap: "wrap",
    gap: 6,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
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
    padding: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    overflow: "hidden",
  },
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 18,
  },
  statCard: {
    width: "30%",
    flexGrow: 1,
    padding: 10,
    borderWidth: 1,
    alignItems: "center",
    gap: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  statDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  statDotInner: { width: 10, height: 10, borderRadius: 5 },
  statLabel: { fontSize: 10, fontFamily: "Inter_500Medium", textAlign: "center" },
  statValue: { fontSize: 16, fontFamily: "Inter_700Bold" },
  statDiff: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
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
