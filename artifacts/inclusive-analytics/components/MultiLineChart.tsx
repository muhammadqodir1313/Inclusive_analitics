import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import Svg, {
  Path,
  Circle,
  Line,
  Text as SvgText,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg";
import { useColors } from "@/hooks/useColors";

export interface ChartSeries {
  label: string;
  color: string;
  data: number[];
}

interface MultiLineChartProps {
  series: ChartSeries[];
  xLabels: string[];
  height?: number;
}

export function MultiLineChart({ series, xLabels, height = 220 }: MultiLineChartProps) {
  const colors = useColors();
  const paddingLeft = 38;
  const paddingRight = 14;
  const paddingTop = 14;
  const paddingBottom = 28;
  const chartWidth = 320;
  const innerW = chartWidth - paddingLeft - paddingRight;
  const innerH = height - paddingTop - paddingBottom;

  const n = xLabels.length;
  const toX = (i: number) => paddingLeft + (n > 1 ? (i / (n - 1)) * innerW : innerW / 2);
  const toY = (v: number) => paddingTop + (1 - v) * innerH;

  const gridLines = [0, 0.25, 0.5, 0.75, 1.0];

  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Svg width={chartWidth} height={height}>
          <Defs>
            {series.map((s) => (
              <LinearGradient key={`grad-${s.label}`} id={`grad-${s.label}`} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={s.color} stopOpacity="0.12" />
                <Stop offset="1" stopColor={s.color} stopOpacity="0" />
              </LinearGradient>
            ))}
          </Defs>

          {gridLines.map((g) => (
            <Line
              key={g}
              x1={paddingLeft}
              y1={toY(g)}
              x2={paddingLeft + innerW}
              y2={toY(g)}
              stroke={colors.border}
              strokeWidth={0.7}
              strokeDasharray="3,4"
            />
          ))}
          {gridLines.map((g) => (
            <SvgText
              key={`lbl-${g}`}
              x={paddingLeft - 5}
              y={toY(g) + 4}
              fontSize={9}
              fill={colors.mutedForeground}
              textAnchor="end"
            >
              {Math.round(g * 100)}
            </SvgText>
          ))}

          {series.map((s) => {
            const pathD = s.data
              .map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i)} ${toY(v)}`)
              .join(" ");
            const areaD =
              pathD +
              ` L ${toX(s.data.length - 1)} ${paddingTop + innerH}` +
              ` L ${toX(0)} ${paddingTop + innerH} Z`;
            return (
              <React.Fragment key={s.label}>
                <Path d={areaD} fill={`url(#grad-${s.label})`} />
                <Path
                  d={pathD}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {s.data.map((v, i) => (
                  <Circle
                    key={i}
                    cx={toX(i)}
                    cy={toY(v)}
                    r={3.5}
                    fill={colors.card}
                    stroke={s.color}
                    strokeWidth={1.8}
                  />
                ))}
              </React.Fragment>
            );
          })}

          {xLabels.map((lbl, i) => (
            <SvgText
              key={`x-${i}`}
              x={toX(i)}
              y={height - 6}
              fontSize={9}
              fill={colors.mutedForeground}
              textAnchor="middle"
            >
              {lbl}
            </SvgText>
          ))}
        </Svg>
      </ScrollView>

      <View style={styles.legend}>
        {series.map((s) => (
          <View key={s.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: s.color }]} />
            <Text style={[styles.legendText, { color: colors.mutedForeground }]}>
              {s.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 10,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
});
