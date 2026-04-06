import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Student } from "@/models/student";
import { calculateIAEI } from "@/utils/iaeiCalculator";

interface StudentCardProps {
  student: Student;
  onPress: () => void;
  isSelected?: boolean;
}

export function StudentCard({ student, onPress, isSelected = false }: StudentCardProps) {
  const colors = useColors();
  const iaei = calculateIAEI(
    student.academic,
    student.participation,
    student.social,
    student.communication,
    student.independence
  );

  const initials = student.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={[
        styles.card,
        {
          backgroundColor: isSelected ? colors.primary + "15" : colors.card,
          borderRadius: colors.radius,
          borderColor: isSelected ? colors.primary : colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.avatar,
          { backgroundColor: iaei.color + "25", borderColor: iaei.color + "40" },
        ]}
      >
        <Text style={[styles.initials, { color: iaei.color }]}>{initials}</Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]}>
          {student.name}
        </Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {student.age} yosh · {student.grade}
        </Text>
      </View>
      <View style={styles.right}>
        <View
          style={[
            styles.levelPill,
            { backgroundColor: iaei.color + "20" },
          ]}
        >
          <Text style={[styles.levelText, { color: iaei.color }]}>
            {iaei.level}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={14} color={colors.mutedForeground} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderWidth: 1,
    gap: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  initials: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  sub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  right: {
    alignItems: "center",
    gap: 4,
  },
  levelPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  levelText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
});
