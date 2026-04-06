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
import { IAEICard } from "@/components/IAEICard";
import { MetricBar } from "@/components/MetricBar";
import { StudentCard } from "@/components/StudentCard";
import { calculateIAEI } from "@/utils/iaeiCalculator";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, students, selectedStudent, selectStudent } = useApp();

  if (!selectedStudent) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.background }]}>
        <Ionicons name="person-outline" size={40} color={colors.mutedForeground} />
        <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
          O'quvchi tanlanmagan
        </Text>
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

  const metrics = [
    { label: "Akademik rivojlanish", shortLabel: "A", value: selectedStudent.academic, color: "#1a6eb5" },
    { label: "Ishtirok etish", shortLabel: "I", value: selectedStudent.participation, color: "#00b4a2" },
    { label: "Ijtimoiy moslashuv", shortLabel: "IJ", value: selectedStudent.social, color: "#f4a261" },
    { label: "Muloqot faolligi", shortLabel: "M", value: selectedStudent.communication, color: "#9b5de5" },
    { label: "Mustaqillik", shortLabel: "MU", value: selectedStudent.independence, color: "#2dc653" },
  ];

  const topPadding = Platform.OS === "web" ? insets.top + 67 : insets.top;

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding, paddingBottom: insets.bottom + 20 + (Platform.OS === "web" ? 34 : 0) },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            Xush kelibsiz, {user?.name?.split(" ")[0] ?? "O'qituvchi"}
          </Text>
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>
            O'quvchi Analitikasi
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.profileBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => router.push("/profile")}
        >
          <Ionicons name="person-circle" size={26} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Faol o'quvchi
        </Text>
        <View
          style={[
            styles.studentInfo,
            { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
          ]}
        >
          <View style={[styles.studentAvatar, { backgroundColor: iaei.color + "25" }]}>
            <Text style={[styles.studentInitials, { color: iaei.color }]}>
              {selectedStudent.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.studentName, { color: colors.foreground }]}>
              {selectedStudent.name}
            </Text>
            <Text style={[styles.studentSub, { color: colors.mutedForeground }]}>
              {selectedStudent.age} yosh · {selectedStudent.grade}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/studentProfile")}
            style={[styles.profileLink, { backgroundColor: colors.primary + "15", borderRadius: 10 }]}
          >
            <Text style={[styles.profileLinkText, { color: colors.primary }]}>Profil</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Inklyuziv Faollik Samaradorlik Indeksi
        </Text>
        <IAEICard result={iaei} />
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Rivojlanish ko'rsatkichlari
        </Text>
        <View
          style={[
            styles.metricsCard,
            { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
          ]}
        >
          {metrics.map((m, idx) => (
            <MetricBar
              key={m.shortLabel}
              label={m.label}
              shortLabel={m.shortLabel}
              value={m.value}
              color={m.color}
              delay={idx * 80}
            />
          ))}
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.primary, borderRadius: colors.radius }]}
          onPress={() => router.push("/analytics")}
          activeOpacity={0.85}
        >
          <Ionicons name="bar-chart-outline" size={18} color="#fff" />
          <Text style={styles.actionBtnText}>Batafsil tahlil</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtnSecondary, { backgroundColor: colors.accent + "15", borderRadius: colors.radius, borderColor: colors.accent + "40" }]}
          onPress={() => router.push("/recommendations")}
          activeOpacity={0.85}
        >
          <Ionicons name="bulb-outline" size={18} color={colors.accent} />
          <Text style={[styles.actionBtnTextSec, { color: colors.accent }]}>Tavsiyalar</Text>
        </TouchableOpacity>
      </View>

      {students.length > 1 && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            Barcha o'quvchilar
          </Text>
          {students.map((s) => (
            <StudentCard
              key={s.id}
              student={s}
              onPress={() => selectStudent(s)}
              isSelected={s.id === selectedStudent.id}
            />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 18, gap: 0 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
    marginTop: 8,
  },
  greeting: { fontSize: 13, fontFamily: "Inter_400Regular" },
  pageTitle: { fontSize: 24, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  profileBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  section: { marginBottom: 18 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  studentInfo: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  studentAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  studentInitials: { fontSize: 14, fontFamily: "Inter_700Bold" },
  studentName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  studentSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  profileLink: { paddingHorizontal: 12, paddingVertical: 6 },
  profileLinkText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  metricsCard: {
    padding: 16,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  actionRow: { flexDirection: "row", gap: 10, marginBottom: 18 },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 46,
    gap: 7,
  },
  actionBtnText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  actionBtnSecondary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 46,
    gap: 7,
    borderWidth: 1,
  },
  actionBtnTextSec: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
});
