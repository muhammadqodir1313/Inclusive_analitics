import React, { useState } from "react";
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
import { calculateIAEI } from "@/utils/iaeiCalculator";
import { SimpleLineChart } from "@/components/SimpleLineChart";

export default function StudentProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { selectedStudent } = useApp();
  const [expandedSection, setExpandedSection] = useState<string | null>("academic");

  if (!selectedStudent) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>No student selected</Text>
      </View>
    );
  }

  const iaei = calculateIAEI(
    selectedStudent.academic,
    selectedStudent.participation,
    selectedStudent.social,
    selectedStudent.communication,
    selectedStudent.independence
  );

  const chartData = selectedStudent.history.map((h) => ({
    label: new Date(h.date).toLocaleString("default", { month: "short" }),
    value: h.academic,
  }));

  const iepSections = [
    {
      key: "academic",
      icon: "book-outline" as const,
      title: "Academic Goals",
      color: "#1a6eb5",
      content:
        "Focus on reading comprehension and mathematics problem-solving. Weekly progress assessments with individualized worksheets. Target: reach grade-level proficiency by end of semester.",
    },
    {
      key: "communication",
      icon: "chatbubble-outline" as const,
      title: "Communication Skills",
      color: "#9b5de5",
      content:
        "Develop verbal expression through structured storytelling exercises. Practice asking for help using complete sentences. Participate in daily 10-minute conversation circles.",
    },
    {
      key: "social",
      icon: "people-outline" as const,
      title: "Social Adaptation",
      color: "#f4a261",
      content:
        "Encourage cooperative play and team activities. Teach conflict resolution strategies using role-play scenarios. Join a peer buddy program with a supportive classmate.",
    },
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
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Student Profile</Text>
        <View style={{ width: 36 }} />
      </View>

      <View
        style={[
          styles.heroCard,
          { backgroundColor: colors.primary, borderRadius: colors.radius },
        ]}
      >
        <View style={styles.heroAvatar}>
          <Text style={styles.heroInitials}>
            {selectedStudent.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </Text>
        </View>
        <Text style={styles.heroName}>{selectedStudent.name}</Text>
        <Text style={styles.heroSub}>
          Age {selectedStudent.age} · {selectedStudent.grade}
        </Text>
        <View style={styles.heroBadge}>
          <View style={[styles.dot, { backgroundColor: iaei.color }]} />
          <Text style={styles.heroLevel}>{iaei.level} Engagement</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Academic Progress Over Time
        </Text>
        <View
          style={[
            styles.chartCard,
            { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.chartTitle, { color: colors.foreground }]}>
            Academic Development
          </Text>
          <SimpleLineChart data={chartData} color="#1a6eb5" height={140} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Individual Education Plan (IEP)
        </Text>
        {iepSections.map((sec) => (
          <TouchableOpacity
            key={sec.key}
            onPress={() =>
              setExpandedSection(expandedSection === sec.key ? null : sec.key)
            }
            activeOpacity={0.8}
            style={[
              styles.iepCard,
              {
                backgroundColor: colors.card,
                borderRadius: colors.radius,
                borderColor: expandedSection === sec.key ? sec.color : colors.border,
              },
            ]}
          >
            <View style={styles.iepHeader}>
              <View style={[styles.iepIcon, { backgroundColor: sec.color + "20" }]}>
                <Ionicons name={sec.icon} size={18} color={sec.color} />
              </View>
              <Text style={[styles.iepTitle, { color: colors.foreground }]}>
                {sec.title}
              </Text>
              <Ionicons
                name={expandedSection === sec.key ? "chevron-up" : "chevron-down"}
                size={16}
                color={colors.mutedForeground}
              />
            </View>
            {expandedSection === sec.key && (
              <Text style={[styles.iepContent, { color: colors.mutedForeground }]}>
                {sec.content}
              </Text>
            )}
          </TouchableOpacity>
        ))}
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
    marginBottom: 18,
    marginTop: 8,
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  pageTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  heroCard: {
    padding: 24,
    alignItems: "center",
    gap: 6,
    marginBottom: 22,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 6,
  },
  heroAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  heroInitials: { fontSize: 26, fontFamily: "Inter_700Bold", color: "#fff" },
  heroName: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  heroSub: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)" },
  heroBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    marginTop: 4,
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  heroLevel: { fontSize: 13, fontFamily: "Inter_600SemiBold", color: "#fff" },
  section: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  chartCard: {
    padding: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    overflow: "hidden",
  },
  chartTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 12 },
  iepCard: {
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  iepHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  iepIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  iepTitle: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold" },
  iepContent: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, marginTop: 10 },
});
