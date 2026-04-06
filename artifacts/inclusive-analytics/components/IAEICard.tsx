import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";
import { IAEIResult, formatIAEI } from "@/utils/iaeiCalculator";
import { useEffect } from "react";

interface IAEICardProps {
  result: IAEIResult;
}

export function IAEICard({ result }: IAEICardProps) {
  const colors = useColors();
  const scale = useSharedValue(0.85);
  const opacity = useSharedValue(0);

  useEffect(() => {
    scale.value = withDelay(100, withSpring(1, { damping: 14 }));
    opacity.value = withDelay(100, withSpring(1));
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const percentage = Math.round(result.value * 100);
  const circleSize = 110;
  const strokeWidth = 10;
  const radius = (circleSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = circumference * (1 - result.value);

  return (
    <Animated.View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderRadius: colors.radius },
        animStyle,
      ]}
    >
      <View style={styles.row}>
        <View style={styles.circleWrap}>
          <View
            style={[
              styles.circleOuter,
              { borderColor: result.color + "30", width: circleSize, height: circleSize, borderRadius: circleSize / 2 },
            ]}
          />
          <View
            style={[
              styles.circleInner,
              {
                borderColor: result.color,
                width: circleSize - strokeWidth * 2,
                height: circleSize - strokeWidth * 2,
                borderRadius: (circleSize - strokeWidth * 2) / 2,
                borderWidth: strokeWidth,
              },
            ]}
          >
            <Text style={[styles.scoreText, { color: result.color }]}>
              {percentage}
            </Text>
            <Text style={[styles.scoreLabel, { color: colors.mutedForeground }]}>
              / 100
            </Text>
          </View>
        </View>
        <View style={styles.info}>
          <Text style={[styles.iaeiLabel, { color: colors.mutedForeground }]}>
            IAEI Score
          </Text>
          <View
            style={[
              styles.levelBadge,
              { backgroundColor: result.color + "20", borderColor: result.color + "50" },
            ]}
          >
            <View style={[styles.levelDot, { backgroundColor: result.color }]} />
            <Text style={[styles.levelText, { color: result.color }]}>
              {result.level} Engagement
            </Text>
          </View>
          <Text
            style={[styles.summary, { color: colors.mutedForeground }]}
            numberOfLines={3}
          >
            {result.summary}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  circleWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  circleOuter: {
    position: "absolute",
    borderWidth: 2,
  },
  circleInner: {
    alignItems: "center",
    justifyContent: "center",
  },
  scoreText: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    lineHeight: 32,
  },
  scoreLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  info: {
    flex: 1,
    gap: 8,
  },
  iaeiLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
  levelDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  levelText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  summary: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 17,
  },
});
