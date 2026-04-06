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

interface Recommendation {
  title: string;
  description: string;
  target: string;
  targetLabel: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  priority: "high" | "medium" | "low";
}

function generateRecommendations(
  A: number, P: number, S: number, C: number, I: number,
  colors: ReturnType<typeof useColors>
): Recommendation[] {
  const recs: Recommendation[] = [];

  if (A < 0.4) {
    recs.push({
      title: "Jadal akademik qo'llab-quvvatlash",
      description: "Har kuni individual repetitorlik seanslarini rejalashtiring. Ko'p sezgiyli o'quv materiallaridan foydalaning va murakkab vazifalarni kichik qismlarga bo'ling. Haftalik taraqqiyotni kuzating.",
      target: "A",
      targetLabel: "Akademik",
      icon: "book-outline",
      color: "#1a6eb5",
      priority: "high",
    });
  } else if (A < 0.7) {
    recs.push({
      title: "Akademik boyitish faoliyatlari",
      description: "Ishtirokni oshirish uchun loyiha asosidagi o'rganishni joriy qiling. O'quvchining joriy darajasiga moslashtirilgan topshiriqlar bering. Bosqichma-bosqich maqsadlar belgilang.",
      target: "A",
      targetLabel: "Akademik",
      icon: "school-outline",
      color: "#1a6eb5",
      priority: "medium",
    });
  }

  if (P < 0.4) {
    recs.push({
      title: "Guruh ishlarida qatnashish",
      description: "O'quvchiga aniq va boshqariladigan rol berilgan kichik guruh faoliyatlarini tashkil eting. Tashvishni kamaytirish va ishtirokdagi ishonchni shakllantirish uchun hamkorlik tuzilmalaridan foydalaning.",
      target: "P",
      targetLabel: "Ishtirok",
      icon: "people-outline",
      color: "#00b4a2",
      priority: "high",
    });
  } else if (P < 0.7) {
    recs.push({
      title: "Sinf ishtirokini kengaytirish",
      description: "'O'yla-juftlash-ulash' texnikasi orqali ixtiyoriy javoblarni rag'batlantiring. Aniqlik emas, sa'y-harakat uchun maqtash orqali xavfsiz muhit yarating.",
      target: "P",
      targetLabel: "Ishtirok",
      icon: "hand-left-outline",
      color: "#00b4a2",
      priority: "medium",
    });
  }

  if (S < 0.4) {
    recs.push({
      title: "Ijtimoiy o'zaro ta'sir mashqlari",
      description: "Har kuni tuzilgan tengdosh o'yin seanslarini amalga oshiring. Mos ijtimoiy munosabatlar va ziddiyatlarni hal qilishni mashq qilish uchun ijtimoiy hikoyalar va rol o'yinlaridan foydalaning.",
      target: "S",
      targetLabel: "Ijtimoiy",
      icon: "heart-outline",
      color: "#f4a261",
      priority: "high",
    });
  } else if (S < 0.7) {
    recs.push({
      title: "Tengdoshlar hamkorlik dasturi",
      description: "Hamkorlik loyihalari uchun ijtimoiy jihatdan malakali tengdosh bilan jufting. Qo'shimcha mashg'ulotlar yoki qiziqishlar guruhlari orqali ijobiy munosabatlarni osonlashtiring.",
      target: "S",
      targetLabel: "Ijtimoiy",
      icon: "person-add-outline",
      color: "#f4a261",
      priority: "medium",
    });
  }

  if (C < 0.4) {
    recs.push({
      title: "Muloqot treningi",
      description: "Muqobil va qo'shimcha muloqot vositalarini tanishtiring. Vizual qo'llab-quvvatlash va suhbat boshlashlar bilan kunlik 15 daqiqalik tuzilgan og'zaki amaliyot seanslarini o'tkazing.",
      target: "C",
      targetLabel: "Muloqot",
      icon: "chatbubbles-outline",
      color: "#9b5de5",
      priority: "high",
    });
  } else if (C < 0.7) {
    recs.push({
      title: "Ifodali til rivojlantirish",
      description: "Tavsiflovchi hikoya aytish va taqdimot ko'nikmalarini mashq qiling. Yangi so'z boyligini kuzatish va mustahkamlash uchun lug'at daftarlaridan foydalaning. Kunlik og'zaki til mashqlarida qatnashing.",
      target: "C",
      targetLabel: "Muloqot",
      icon: "mic-outline",
      color: "#9b5de5",
      priority: "medium",
    });
  }

  if (I < 0.4) {
    recs.push({
      title: "O'z-o'zini boshqarish ko'nikmalari",
      description: "Qaror qabul qilishni rivojlantirish uchun vizual jadvallar va tanlov taxtalarini tanishtiring. Mustaqillikni rag'batlantirish uchun vazifa ro'yxatlaridan foydalaning. Vaqt o'tishi bilan ko'rsatmalarni asta-sekin kamaytiring.",
      target: "I",
      targetLabel: "Mustaqillik",
      icon: "shield-checkmark-outline",
      color: "#2dc653",
      priority: "high",
    });
  } else if (I < 0.7) {
    recs.push({
      title: "Mustaqil ish odatlarini shakllantirish",
      description: "Bosqichma-bosqich murakkablashib boruvchi mustaqil vazifalar bering. Aks ettirish daftarlari yordamida o'z-o'zini kuzatish strategiyalarini o'rgating. Muvaffaqiyatli mustaqil vazifa bajarishni taqdirlang.",
      target: "I",
      targetLabel: "Mustaqillik",
      icon: "fitness-outline",
      color: "#2dc653",
      priority: "medium",
    });
  }

  if (recs.length === 0) {
    recs.push({
      title: "Yuqori natijani saqlab qolish",
      description: "Joriy ta'lim strategiyalarini davom ettiring. Ushbu yuqori natijalarga erishgan o'quvchini yanada qiyinlashtirish uchun boyitish dasturlari va etakchilik imkoniyatlarini ko'rib chiqing.",
      target: "IFSI",
      targetLabel: "Umumiy",
      icon: "star-outline",
      color: colors.accent,
      priority: "low",
    });
  }

  return recs;
}

export default function RecommendationsScreen() {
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

  const recs = generateRecommendations(
    selectedStudent.academic,
    selectedStudent.participation,
    selectedStudent.social,
    selectedStudent.communication,
    selectedStudent.independence,
    colors
  );

  const highPriority = recs.filter((r) => r.priority === "high");
  const medLow = recs.filter((r) => r.priority !== "high");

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
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>
          Pedagogik Tavsiyalar
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <View
        style={[
          styles.banner,
          { backgroundColor: colors.accent + "15", borderRadius: colors.radius, borderColor: colors.accent + "30" },
        ]}
      >
        <Ionicons name="bulb" size={18} color={colors.accent} />
        <Text style={[styles.bannerText, { color: colors.foreground }]}>
          <Text style={{ fontFamily: "Inter_700Bold" }}>{selectedStudent.name.split(" ")[0]}</Text>{" "}
          uchun {recs.length} ta tavsiya
        </Text>
      </View>

      {highPriority.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.danger }]}>
            Ustuvor choralar
          </Text>
          {highPriority.map((rec, i) => (
            <RecCard key={i} rec={rec} colors={colors} />
          ))}
        </View>
      )}

      {medLow.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            Qo'shimcha tavsiyalar
          </Text>
          {medLow.map((rec, i) => (
            <RecCard key={i} rec={rec} colors={colors} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function RecCard({ rec, colors }: { rec: Recommendation; colors: ReturnType<typeof useColors> }) {
  return (
    <View
      style={[
        styles.recCard,
        {
          backgroundColor: colors.card,
          borderRadius: colors.radius,
          borderColor: colors.border,
          borderLeftColor: rec.color,
        },
      ]}
    >
      <View style={styles.recHeader}>
        <View style={[styles.recIcon, { backgroundColor: rec.color + "20" }]}>
          <Ionicons name={rec.icon} size={18} color={rec.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.recTitle, { color: colors.foreground }]}>{rec.title}</Text>
          <View style={[styles.targetTag, { backgroundColor: rec.color + "15" }]}>
            <Text style={[styles.targetText, { color: rec.color }]}>
              {rec.targetLabel}
            </Text>
          </View>
        </View>
      </View>
      <Text style={[styles.recDesc, { color: colors.mutedForeground }]}>
        {rec.description}
      </Text>
    </View>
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
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    padding: 12,
    borderWidth: 1,
    marginBottom: 18,
  },
  bannerText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  section: { marginBottom: 18 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  recCard: {
    borderWidth: 1,
    borderLeftWidth: 3.5,
    padding: 14,
    marginBottom: 10,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  recHeader: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  recIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  recTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  targetTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  targetText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  recDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
});
