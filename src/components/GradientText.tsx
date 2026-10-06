/**
 * GradientText — Teks dengan gradasi warna Cyan → Indigo (token tema).
 * Menggunakan react-native-svg (LinearGradient + SvgText) yang kompatibel
 * dengan React Native New Architecture (Fabric) tanpa dependensi native eksternal.
 *
 * Mengukur ukuran teks secara presisi dan menambahkan padding visual agar
 * glyph font Plus Jakarta Sans (titik, tanda seru, dll) tidak terpotong (clipping).
 */
import React, { useState } from "react";
import {
  View,
  Text,
  type TextStyle,
  type LayoutChangeEvent,
} from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { colors } from "@/constants/theme";

interface GradientTextProps {
  /** Konten teks yang diberi gradasi */
  text: string;
  /** Warna gradasi [awal, akhir]. Default: Cyan (#06B6D4) -> Indigo (#6366F1) */
  gradientColors?: readonly [string, string];
  /** Ukuran font. Default: 24 */
  fontSize?: number;
  /** Nama keluarga font. Default: PlusJakartaSans_700Bold */
  fontFamily?: string;
  /** ID unik untuk SVG gradient def (opsional jika ada multiple) */
  gradientId?: string;
  /** Style tambahan untuk wrapper */
  style?: TextStyle;
}

export function GradientText({
  text,
  gradientColors = [colors.primary[500], colors.accent[500]],
  fontSize = 24,
  fontFamily = "PlusJakartaSans_700Bold",
  gradientId = "textGradCyanIndigo",
  style,
}: GradientTextProps) {
  const [layout, setLayout] = useState<{ width: number; height: number } | null>(
    null
  );

  const handleLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      // Bulatkan ke atas dan tambahkan safety padding 4px agar glyph tidak terpotong
      setLayout({
        width: Math.ceil(width) + 4,
        height: Math.ceil(height) + 4,
      });
    }
  };

  // Garis baseline Y untuk SVG: proporsional dengan fontSize
  const svgY = fontSize * 0.94;

  return (
    <View style={[{ position: "relative" }, style]}>
      {/* Teks asli untuk perhitungan layout flexbox dan aksesibilitas screen reader.
          Saat layout belum terukur (frame 0), teks ini ditampilkan dengan warna primer
          agar tidak terjadi kedipan kosong (flicker). */}
      <Text
        onLayout={handleLayout}
        style={{
          fontSize,
          fontFamily,
          color: colors.primary[500],
          opacity: layout ? 0 : 1,
          includeFontPadding: false,
        }}
        accessibilityRole="text"
      >
        {text}
      </Text>

      {/* Lapisan SVG Gradient Text yang menimpa presisi di atasnya */}
      {layout && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: layout.width,
            height: layout.height,
          }}
        >
          <Svg width={layout.width} height={layout.height}>
            <Defs>
              <LinearGradient
                id={gradientId}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <Stop offset="0%" stopColor={gradientColors[0]} />
                <Stop offset="100%" stopColor={gradientColors[1]} />
              </LinearGradient>
            </Defs>
            <SvgText
              fill={`url(#${gradientId})`}
              fontSize={fontSize}
              fontFamily={fontFamily}
              x={0}
              y={svgY}
            >
              {text}
            </SvgText>
          </Svg>
        </View>
      )}
    </View>
  );
}
