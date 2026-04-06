import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface MetricBarProps {
  label: string;
  shortLabel: string;
  value: number;
  color: string;
  delay?: number;
}

export function MetricBar({ label, shortLabel, value, color, delay = 0 }: MetricBarProps) {
  const colors = useColors();
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withDelay(delay, withSpring(value, { damping: 15 }));
  }, [value, delay]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  const pct = Math.round(value * 100);

  return (
    <View style={styles.row}>
      <View style={[styles.badge, { backgroundColor: color + "20" }]}>
        <Text style={[styles.badgeText, { color }]}>{shortLabel}</Text>
      </View>
      <View style={styles.middle}>
        <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
        <View style={[styles.track, { backgroundColor: colors.muted }]}>
          <Animated.View
            style={[styles.fill, { backgroundColor: color }, barStyle]}
          />
        </View>
      </View>
      <Text style={[styles.value, { color: colors.foreground }]}>{pct}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  middle: {
    flex: 1,
    gap: 4,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 3,
  },
  value: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    width: 36,
    textAlign: "right",
  },
});
