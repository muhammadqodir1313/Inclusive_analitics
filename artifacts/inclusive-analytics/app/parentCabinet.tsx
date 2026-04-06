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
import { calculateIAEI, formatIAEI } from "@/utils/iaeiCalculator";
import { MetricBar } from "@/components/MetricBar";

const HOME_RECOMMENDATIONS = [
  {
    icon: "chatbubble-ellipses-outline" as const,
    title: "Kunlik muloqot o'yinlari",
    description: "Har kech 10 daqiqa so'z o'yinlari yoki hikoya aytish faoliyatlarini bajarish.",
    color: "#9b5de5",
  },
  {
    icon: "book-outline" as const,
    title: "Birgalikda o'qish vaqti",
    description: "Uxlashdan oldin 20 daqiqa birgalikda o'qish. Jumlalarni navbatma-navbat ovoz chiqarib o'qish.",
    color: "#1a6eb5",
  },
  {
    icon: "bicycle-outline" as const,
    title: "Tashqi ijtimoiy faoliyatlar",
    description: "Ijtimoiy ishonchni rivojlantirish uchun haftada 2-3 marta o'yin uchrashuvlari yoki guruh tadbirlarini tashkil eting.",
    color: "#f4a261",
  },
  {
    icon: "checkmark-circle-outline" as const,
    title: "Mustaqillik uchun uy vazifalari",
    description: "Stol yig'ish yoki xonasini tartibga solish kabi yoshga mos uy ishlarini topshiring.",
    color: "#2dc653",
  },
  {
    icon: "star-outline" as const,
    title: "Yutuqlarni nishonlash",
    description: "Ijobiy xatti-harakatlarni mustahkamlash uchun har bir kichik g'alabani aniq maqtov bilan tan oling.",
    color: "#00b4a2",
  },
];

export default function ParentCabinetScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { selectedStudent } = useApp();

  if (!selectedStudent) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>O'quvchi tanlanmagan</Text>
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

  const prevMonth = selectedStudent.history[selectedStudent.history.length - 2];
  const prevIAEI = prevMonth
    ? calculateIAEI(
        prevMonth.academic,
        prevMonth.participation,
        prevMonth.social,
        prevMonth.communication,
        prevMonth.independence
      )
    : null;

  const improvement = prevIAEI
    ? ((iaei.value - prevIAEI.value) * 100).toFixed(1)
    : null;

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
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Ota-ona Kabineti</Text>
        <View style={{ width: 36 }} />
      </View>

      <View
        style={[
          styles.greeting,
          { backgroundColor: colors.accent, borderRadius: colors.radius },
        ]}
      >
        <Text style={styles.greetingLine}>Farzandingiz</Text>
        <Text style={styles.greetingName}>{selectedStudent.name}</Text>
        <Text style={styles.greetingAge}>{selectedStudent.age} yosh · {selectedStudent.grade}</Text>
      </View>

      {improvement !== null && (
        <View
          style={[
            styles.insightBanner,
            {
              backgroundColor:
                Number(improvement) >= 0 ? colors.success + "15" : colors.danger + "15",
              borderRadius: colors.radius,
              borderColor:
                Number(improvement) >= 0 ? colors.success + "40" : colors.danger + "40",
            },
          ]}
        >
          <Ionicons
            name={Number(improvement) >= 0 ? "arrow-up-circle-outline" : "arrow-down-circle-outline"}
            size={20}
            color={Number(improvement) >= 0 ? colors.success : colors.danger}
          />
          <Text style={[styles.insightText, { color: colors.foreground }]}>
            Farzandingizning umumiy faollik ko'rsatkichi o'tgan oyga nisbatan{" "}
            <Text style={{ fontFamily: "Inter_700Bold", color: Number(improvement) >= 0 ? colors.success : colors.danger }}>
              {Number(improvement) >= 0 ? "+" : ""}{improvement}%
            </Text>{" "}
            {Number(improvement) >= 0 ? "o'sdi" : "pasaydi"}.{" "}
            {selectedStudent.social < 0.5
              ? "Ijtimoiy moslashuvga uyda alohida e'tibor bering."
              : "Zo'r qo'llab-quvvatlashingizni davom ettiring!"}
          </Text>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionRow}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            IFSI ko'rsatkichi
          </Text>
          <View style={[styles.levelPill, { backgroundColor: iaei.color + "20" }]}>
            <Text style={[styles.levelText, { color: iaei.color }]}>{iaei.level}</Text>
          </View>
        </View>
        <View
          style={[
            styles.scoreCard,
            { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.scoreNumber, { color: iaei.color }]}>
            {formatIAEI(iaei.value)}
          </Text>
          <Text style={[styles.scoreDesc, { color: colors.mutedForeground }]}>
            {iaei.summary}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Rivojlanish qisqacha ko'rinishi
        </Text>
        <View
          style={[
            styles.metricsCard,
            { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
          ]}
        >
          {metrics.map((m, i) => (
            <MetricBar key={m.shortLabel} {...m} delay={i * 80} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Uy tavsiyalari
        </Text>
        {HOME_RECOMMENDATIONS.map((rec, i) => (
          <View
            key={i}
            style={[
              styles.recRow,
              {
                backgroundColor: colors.card,
                borderRadius: colors.radius,
                borderColor: colors.border,
                borderLeftColor: rec.color,
              },
            ]}
          >
            <View style={[styles.recIcon, { backgroundColor: rec.color + "20" }]}>
              <Ionicons name={rec.icon} size={17} color={rec.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.recTitle, { color: colors.foreground }]}>{rec.title}</Text>
              <Text style={[styles.recDesc, { color: colors.mutedForeground }]}>{rec.description}</Text>
            </View>
          </View>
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
    marginBottom: 16,
    marginTop: 8,
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  pageTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  greeting: {
    padding: 22,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  greetingLine: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.85)" },
  greetingName: { fontSize: 26, fontFamily: "Inter_700Bold", color: "#fff", marginTop: 2 },
  greetingAge: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.8)" },
  insightBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    padding: 13,
    borderWidth: 1,
    marginBottom: 18,
  },
  insightText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
  section: { marginBottom: 20 },
  sectionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  levelPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  levelText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  scoreCard: {
    padding: 16,
    borderWidth: 1,
    alignItems: "center",
    gap: 8,
  },
  scoreNumber: { fontSize: 40, fontFamily: "Inter_700Bold" },
  scoreDesc: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 18 },
  metricsCard: { padding: 16, borderWidth: 1 },
  recRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 13,
    borderWidth: 1,
    borderLeftWidth: 3.5,
    marginBottom: 8,
  },
  recIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginTop: 1 },
  recTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  recDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
});
