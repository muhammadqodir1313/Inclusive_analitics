import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Path, Circle, Line, Text as SvgText, Defs, LinearGradient, Stop, Rect } from "react-native-svg";
import { useColors } from "@/hooks/useColors";

interface ChartPoint {
  label: string;
  value: number;
}

interface SimpleLineChartProps {
  data: ChartPoint[];
  color: string;
  height?: number;
  showDots?: boolean;
}

export function SimpleLineChart({
  data,
  color,
  height = 140,
  showDots = true,
}: SimpleLineChartProps) {
  const colors = useColors();
  const paddingLeft = 36;
  const paddingRight = 12;
  const paddingTop = 12;
  const paddingBottom = 24;
  const chartWidth = 300;
  const chartHeight = height;
  const innerW = chartWidth - paddingLeft - paddingRight;
  const innerH = chartHeight - paddingTop - paddingBottom;

  if (!data.length) return null;

  const minV = 0;
  const maxV = 1;

  const toX = (i: number) =>
    paddingLeft + (i / (data.length - 1)) * innerW;
  const toY = (v: number) =>
    paddingTop + (1 - (v - minV) / (maxV - minV)) * innerH;

  const pathD = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(d.value)}`)
    .join(" ");

  const areaD =
    pathD +
    ` L ${toX(data.length - 1)} ${paddingTop + innerH}` +
    ` L ${toX(0)} ${paddingTop + innerH} Z`;

  const gridLines = [0, 0.25, 0.5, 0.75, 1.0];

  return (
    <View style={styles.wrap}>
      <Svg width={chartWidth} height={chartHeight}>
        <Defs>
          <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.18" />
            <Stop offset="1" stopColor={color} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        {gridLines.map((g) => (
          <Line
            key={g}
            x1={paddingLeft}
            y1={toY(g)}
            x2={paddingLeft + innerW}
            y2={toY(g)}
            stroke={colors.border}
            strokeWidth={0.8}
            strokeDasharray="3,4"
          />
        ))}
        {gridLines.map((g) => (
          <SvgText
            key={`lbl-${g}`}
            x={paddingLeft - 6}
            y={toY(g) + 4}
            fontSize={9}
            fill={colors.mutedForeground}
            textAnchor="end"
          >
            {Math.round(g * 100)}
          </SvgText>
        ))}
        <Path d={areaD} fill="url(#areaGrad)" />
        <Path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {showDots &&
          data.map((d, i) => (
            <Circle
              key={i}
              cx={toX(i)}
              cy={toY(d.value)}
              r={4}
              fill={colors.card}
              stroke={color}
              strokeWidth={2}
            />
          ))}
        {data.map((d, i) => (
          <SvgText
            key={`x-${i}`}
            x={toX(i)}
            y={chartHeight - 6}
            fontSize={9}
            fill={colors.mutedForeground}
            textAnchor="middle"
          >
            {d.label}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
  },
});
