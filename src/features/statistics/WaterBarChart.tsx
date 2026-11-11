import React from "react";
import { View, Text } from "react-native";
import Svg, { Rect, Line, Text as SvgText, G } from "react-native-svg";
import { useThemeColors, colors } from "@/constants/theme";

export interface BarChartItem {
  dateKey: string;
  total: number;
  target: number;
  label: string;
}

interface WaterBarChartProps {
  data: BarChartItem[];
  mode: "7d" | "30d";
  height?: number;
}

export function WaterBarChart({
  data,
  mode,
  height = 200,
}: WaterBarChartProps) {
  const { textMuted, border } = useThemeColors();

  if (data.length === 0) {
    return null;
  }

  const paddingBottom = 30;
  const paddingTop = 20;
  const paddingLeft = 44;
  const paddingRight = 12;

  const chartHeight = height - paddingTop - paddingBottom;

  // Compute maximum scale
  const maxDataVal = Math.max(
    ...data.map((d) => d.total),
    ...data.map((d) => d.target),
    1000,
  );
  const maxVal = Math.ceil((maxDataVal * 1.15) / 500) * 500; // Round up to next 500ml

  // Average target line (if target varies per day, use latest target)
  const averageTarget =
    data.reduce((acc, d) => acc + d.target, 0) / data.length || 2000;
  const targetY =
    paddingTop + chartHeight - (averageTarget / maxVal) * chartHeight;

  return (
    <View className="w-full">
      <Svg width="100%" height={height} viewBox={`0 0 340 ${height}`}>
        {/* Horizontal grid lines & Y-axis labels */}
        {[0, 0.5, 1].map((ratio) => {
          const val = Math.round(maxVal * ratio);
          const y = paddingTop + chartHeight - ratio * chartHeight;
          return (
            <G key={ratio}>
              <Line
                x1={paddingLeft}
                y1={y}
                x2={340 - paddingRight}
                y2={y}
                stroke={border}
                strokeWidth={1}
                strokeDasharray="2 2"
              />
              <SvgText
                x={paddingLeft - 6}
                y={y + 4}
                fontSize={13}
                fontFamily="PlusJakartaSans_500Medium"
                fill={textMuted}
                textAnchor="end"
              >
                {val}
              </SvgText>
            </G>
          );
        })}

        {/* Target Line */}
        <Line
          x1={paddingLeft}
          y1={targetY}
          x2={340 - paddingRight}
          y2={targetY}
          stroke={colors.primary[500]}
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />

        {/* Bars */}
        {data.map((item, index) => {
          const totalCount = data.length;
          const availableWidth = 340 - paddingLeft - paddingRight;
          const slotWidth = availableWidth / totalCount;

          const barWidth = mode === "7d" ? Math.min(22, slotWidth * 0.65) : Math.min(6, slotWidth * 0.7);
          const x = paddingLeft + index * slotWidth + (slotWidth - barWidth) / 2;

          const barH = Math.max(2, (item.total / maxVal) * chartHeight);
          const y = paddingTop + chartHeight - barH;

          const isMet = item.total >= item.target;
          const barColor = isMet ? colors.primary[500] : colors.secondary[300];

          // Determine label visibility for 30d mode (show every 5th item + last item)
          const showLabel =
            mode === "7d" || index % 5 === 0 || index === totalCount - 1;

          return (
            <G key={item.dateKey}>
              {/* Bar Rect */}
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={barH}
                rx={barWidth / 3}
                fill={barColor}
              />

              {/* X-axis Label */}
              {showLabel && (
                <SvgText
                  x={x + barWidth / 2}
                  y={height - 8}
                  fontSize={13}
                  fontFamily="PlusJakartaSans_500Medium"
                  fill={textMuted}
                  textAnchor="middle"
                >
                  {item.label}
                </SvgText>
              )}
            </G>
          );
        })}
      </Svg>

      {/* Legend & Target Line indicator */}
      <View className="flex-row items-center justify-between px-2 mt-2">
        <View className="flex-row items-center gap-4">
          <View className="flex-row items-center">
            <View className="w-3 h-3 rounded bg-primary mr-1.5" />
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
              Tercapai
            </Text>
          </View>
          <View className="flex-row items-center">
            <View className="w-3 h-3 rounded bg-secondary-300 mr-1.5" />
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
              Belum
            </Text>
          </View>
        </View>

        <View className="flex-row items-center">
          <View className="w-4 h-0.5 bg-primary mr-1.5 border border-dashed border-primary" />
          <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark">
            Target ({Math.round(averageTarget)} ml)
          </Text>
        </View>
      </View>
    </View>
  );
}
