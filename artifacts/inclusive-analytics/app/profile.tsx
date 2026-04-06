import React from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, students, logout } = useApp();

  const handleLogout = () => {
    Alert.alert("Chiqish", "Haqiqatan ham chiqmoqchimisiz?", [
      { text: "Bekor qilish", style: "cancel" },
      {
        text: "Chiqish",
        style: "destructive",
        onPress: () => {
          logout();
          router.replace("/login");
        },
      },
    ]);
  };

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
        <Text style={[styles.pageTitle, { color: colors.foreground }]}>Mening Profilim</Text>
        <View style={{ width: 36 }} />
      </View>

      <View
        style={[
          styles.profileCard,
          { backgroundColor: colors.primary, borderRadius: colors.radius },
        ]}
      >
        <View style={styles.avatarRing}>
          <Ionicons name="person" size={34} color={colors.primary} />
        </View>
        <Text style={styles.userName}>{user?.name ?? "Foydalanuvchi"}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Ionicons
            name={user?.role === "teacher" ? "school" : "home"}
            size={14}
            color="rgba(255,255,255,0.9)"
          />
          <Text style={styles.roleText}>
            {user?.role === "teacher" ? "O'qituvchi" : "Ota-ona"}
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          Bog'liq o'quvchilar
        </Text>
        {students.map((s) => (
          <View
            key={s.id}
            style={[
              styles.studentRow,
              { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
            ]}
          >
            <View style={[styles.studentAvatar, { backgroundColor: colors.primary + "20" }]}>
              <Text style={[styles.studentInitials, { color: colors.primary }]}>
                {s.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.studentName, { color: colors.foreground }]}>{s.name}</Text>
              <Text style={[styles.studentSub, { color: colors.mutedForeground }]}>
                {s.grade} · {s.age} yosh
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>Tezkor havolalar</Text>
        {[
          { icon: "home-outline" as const, label: "Bosh sahifa", route: "/(tabs)" },
          { icon: "analytics-outline" as const, label: "Tahlil", route: "/analytics" },
          { icon: "bulb-outline" as const, label: "Tavsiyalar", route: "/recommendations" },
          { icon: "people-outline" as const, label: "Ota-ona kabineti", route: "/parentCabinet" },
        ].map((item) => (
          <TouchableOpacity
            key={item.label}
            style={[
              styles.linkRow,
              { backgroundColor: colors.card, borderRadius: colors.radius, borderColor: colors.border },
            ]}
            onPress={() => router.push(item.route as any)}
            activeOpacity={0.75}
          >
            <View style={[styles.linkIcon, { backgroundColor: colors.primary + "15" }]}>
              <Ionicons name={item.icon} size={17} color={colors.primary} />
            </View>
            <Text style={[styles.linkLabel, { color: colors.foreground }]}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[
          styles.logoutBtn,
          { borderColor: colors.destructive, borderRadius: colors.radius },
        ]}
        onPress={handleLogout}
        activeOpacity={0.75}
      >
        <Ionicons name="log-out-outline" size={18} color={colors.destructive} />
        <Text style={[styles.logoutText, { color: colors.destructive }]}>Chiqish</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    marginTop: 8,
  },
  backBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  pageTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  profileCard: {
    padding: 28,
    alignItems: "center",
    gap: 6,
    marginBottom: 22,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 6,
  },
  avatarRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.9)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  userName: { fontSize: 22, fontFamily: "Inter_700Bold", color: "#fff" },
  userEmail: { fontSize: 13, fontFamily: "Inter_400Regular", color: "rgba(255,255,255,0.85)" },
  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    marginTop: 4,
  },
  roleText: { fontSize: 12, fontFamily: "Inter_600SemiBold", color: "#fff" },
  section: { marginBottom: 20 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  studentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    borderWidth: 1,
    marginBottom: 8,
  },
  studentAvatar: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  studentInitials: { fontSize: 14, fontFamily: "Inter_700Bold" },
  studentName: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  studentSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    borderWidth: 1,
    marginBottom: 8,
  },
  linkIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  linkLabel: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 48,
    borderWidth: 1.5,
    marginBottom: 10,
  },
  logoutText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
