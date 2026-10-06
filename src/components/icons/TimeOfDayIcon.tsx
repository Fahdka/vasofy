/**
 * TimeOfDayIcon — Line-art icon senada dengan GlassIcon / VasoMascot.
 * Mewakili periode waktu:
 * - morning: matahari pagi terbit dengan 8 sinar radial pendek
 * - afternoon: matahari siang cerah
 * - evening: matahari terbenam (sunset) di atas horizon air yang tenang
 * - night: bulan sabit melengkung dengan 2 bintang line-art
 */
import React from "react";
import Svg, { Path, Circle, Line } from "react-native-svg";
import type { TimePeriod } from "@/utils/date";

interface TimeOfDayIconProps {
  period: TimePeriod;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function TimeOfDayIcon({
  period,
  size = 22,
  color = "#06B6D4",
  strokeWidth = 1.6,
}: TimeOfDayIconProps) {
  const s = size;

  switch (period) {
    case "morning":
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          {/* Lingkaran matahari */}
          <Circle
            cx="12"
            cy="12"
            r="4.2"
            stroke={color}
            strokeWidth={strokeWidth}
          />
          {/* 8 sinar radial pendek */}
          <Line
            x1="12"
            y1="2.5"
            x2="12"
            y2="4.8"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="12"
            y1="19.2"
            x2="12"
            y2="21.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="2.5"
            y1="12"
            x2="4.8"
            y2="12"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="19.2"
            y1="12"
            x2="21.5"
            y2="12"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="5.3"
            y1="5.3"
            x2="6.9"
            y2="6.9"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="17.1"
            y1="17.1"
            x2="18.7"
            y2="18.7"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="5.3"
            y1="18.7"
            x2="6.9"
            y2="17.1"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="17.1"
            y1="6.9"
            x2="18.7"
            y2="5.3"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        </Svg>
      );

    case "afternoon":
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          {/* Matahari siang tegas */}
          <Circle
            cx="12"
            cy="12"
            r="5"
            stroke={color}
            strokeWidth={strokeWidth}
          />
          {/* Sinar kardinal utama sedikit lebih panjang */}
          <Line
            x1="12"
            y1="2"
            x2="12"
            y2="4.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="12"
            y1="19.5"
            x2="12"
            y2="22"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="2"
            y1="12"
            x2="4.5"
            y2="12"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="19.5"
            y1="12"
            x2="22"
            y2="12"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Sinar diagonal */}
          <Line
            x1="5"
            y1="5"
            x2="6.8"
            y2="6.8"
            stroke={color}
            strokeWidth={strokeWidth * 0.9}
            strokeLinecap="round"
          />
          <Line
            x1="17.2"
            y1="17.2"
            x2="19"
            y2="19"
            stroke={color}
            strokeWidth={strokeWidth * 0.9}
            strokeLinecap="round"
          />
          <Line
            x1="5"
            y1="19"
            x2="6.8"
            y2="17.2"
            stroke={color}
            strokeWidth={strokeWidth * 0.9}
            strokeLinecap="round"
          />
          <Line
            x1="17.2"
            y1="6.8"
            x2="19"
            y2="5"
            stroke={color}
            strokeWidth={strokeWidth * 0.9}
            strokeLinecap="round"
          />
        </Svg>
      );

    case "evening":
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          {/* Garis cakrawala/horizon */}
          <Line
            x1="3"
            y1="15"
            x2="21"
            y2="15"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Setengah lingkaran matahari terbenam menyentuh cakrawala */}
          <Path
            d="M 6.5 15 A 5.5 5.5 0 0 1 17.5 15"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            fill="none"
          />
          {/* Sinar senja melingkar lembut di atas matahari */}
          <Line
            x1="12"
            y1="5"
            x2="12"
            y2="7.5"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="6.8"
            y1="8"
            x2="8.6"
            y2="9.8"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          <Line
            x1="17.2"
            y1="8"
            x2="15.4"
            y2="9.8"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Riak air halus di bawah cakrawala */}
          <Line
            x1="7"
            y1="18"
            x2="17"
            y2="18"
            stroke={color}
            strokeWidth={strokeWidth * 0.8}
            strokeLinecap="round"
            opacity={0.65}
          />
          <Line
            x1="9.5"
            y1="20.5"
            x2="14.5"
            y2="20.5"
            stroke={color}
            strokeWidth={strokeWidth * 0.8}
            strokeLinecap="round"
            opacity={0.35}
          />
        </Svg>
      );

    case "night":
    default:
      return (
        <Svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          {/* Bulan sabit melengkung halus */}
          <Path
            d="M 14.5 4 A 7.5 7.5 0 1 0 19 15.5 A 6.5 6.5 0 0 1 14.5 4 Z"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Bintang line-art mini (atas kanan) */}
          <Line
            x1="18.5"
            y1="4.5"
            x2="18.5"
            y2="8.5"
            stroke={color}
            strokeWidth={strokeWidth * 0.75}
            strokeLinecap="round"
          />
          <Line
            x1="16.5"
            y1="6.5"
            x2="20.5"
            y2="6.5"
            stroke={color}
            strokeWidth={strokeWidth * 0.75}
            strokeLinecap="round"
          />
          {/* Bintang mini titik */}
          <Circle
            cx="20.5"
            cy="11.5"
            r="0.8"
            fill={color}
          />
        </Svg>
      );
  }
}
