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
      title: "Intensive Academic Support",
      description: "Schedule daily one-on-one tutoring sessions. Use multi-sensory learning materials and break complex tasks into smaller achievable steps. Track progress weekly.",
      target: "A",
      targetLabel: "Academic",
      icon: "book-outline",
      color: "#1a6eb5",
      priority: "high",
    });
  } else if (A < 0.7) {
    recs.push({
      title: "Academic Enrichment Activities",
      description: "Introduce project-based learning to boost engagement. Provide differentiated assignments tailored to the student's current level. Set incremental goals.",
      target: "A",
      targetLabel: "Academic",
      icon: "school-outline",
      color: "#1a6eb5",
      priority: "medium",
    });
  }

  if (P < 0.4) {
    recs.push({
      title: "Group Work Participation",
      description: "Assign small group activities where the student has a clear, manageable role. Use cooperative learning structures to reduce anxiety and build confidence in participation.",
      target: "P",
      targetLabel: "Participation",
      icon: "people-outline",
      color: "#00b4a2",
      priority: "high",
    });
  } else if (P < 0.7) {
    recs.push({
      title: "Expand Classroom Participation",
      description: "Encourage voluntary responses using think-pair-share techniques. Create a safe space for risk-taking by celebrating effort over accuracy.",
      target: "P",
      targetLabel: "Participation",
      icon: "hand-left-outline",
      color: "#00b4a2",
      priority: "medium",
    });
  }

  if (S < 0.4) {
    recs.push({
      title: "Social Interaction Exercises",
      description: "Implement structured peer play sessions daily. Use social stories and role-play scenarios to practice appropriate social responses and conflict resolution.",
      target: "S",
      targetLabel: "Social",
      icon: "heart-outline",
      color: "#f4a261",
      priority: "high",
    });
  } else if (S < 0.7) {
    recs.push({
      title: "Peer Buddy Program",
      description: "Pair with a socially skilled peer for collaborative projects. Facilitate positive interactions through shared interest groups or extracurricular activities.",
      target: "S",
      targetLabel: "Social",
      icon: "person-add-outline",
      color: "#f4a261",
      priority: "medium",
    });
  }

  if (C < 0.4) {
    recs.push({
      title: "Communication Training",
      description: "Introduce alternative and augmentative communication (AAC) tools. Daily 15-minute structured verbal practice sessions with visual supports and conversation starters.",
      target: "C",
      targetLabel: "Communication",
      icon: "chatbubbles-outline",
      color: "#9b5de5",
      priority: "high",
    });
  } else if (C < 0.7) {
    recs.push({
      title: "Expressive Language Building",
      description: "Practice descriptive storytelling and presentation skills. Use vocabulary journals to track and reinforce new vocabulary. Engage in daily oral language exercises.",
      target: "C",
      targetLabel: "Communication",
      icon: "mic-outline",
      color: "#9b5de5",
      priority: "medium",
    });
  }

  if (I < 0.4) {
    recs.push({
      title: "Self-Management Skills",
      description: "Introduce visual schedules and choice boards to develop decision-making. Use task checklists to promote independence. Gradually reduce prompts over time.",
      target: "I",
      targetLabel: "Independence",
      icon: "shield-checkmark-outline",
      color: "#2dc653",
      priority: "high",
    });
  } else if (I < 0.7) {
    recs.push({
      title: "Build Independent Work Habits",
      description: "Assign progressively complex independent tasks. Teach self-monitoring strategies using reflection journals. Reward successful self-directed task completion.",
      target: "I",
      targetLabel: "Independence",
      icon: "fitness-outline",
      color: "#2dc653",
      priority: "medium",
    });
  }

  if (recs.length === 0) {
    recs.push({
      title: "Maintain High Performance",
      description: "Continue with current educational strategies. Consider enrichment programs and leadership opportunities to further challenge this high-performing student.",
      target: "IAEI",
      targetLabel: "Overall",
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
        <Text style={{ color: colors.mutedForeground }}>No student selected</Text>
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
          Pedagogical Advice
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
          {recs.length} recommendation{recs.length !== 1 ? "s" : ""} for{" "}
          <Text style={{ fontFamily: "Inter_700Bold" }}>{selectedStudent.name.split(" ")[0]}</Text>
        </Text>
      </View>

      {highPriority.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.danger }]}>
            Priority Actions
          </Text>
          {highPriority.map((rec, i) => (
            <RecCard key={i} rec={rec} colors={colors} />
          ))}
        </View>
      )}

      {medLow.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            Additional Recommendations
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
