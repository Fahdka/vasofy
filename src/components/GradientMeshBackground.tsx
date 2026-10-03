/**
 * GradientMeshBackground
 * Ambient mesh background with 3 fixed color blobs (Cyan, Indigo, Violet).
 * Uses expo-linear-gradient + opacity layering ONLY — no BlurView here.
 * This covers the full screen and must NOT scroll with content.
 */
import React from "react";
import { View, useColorScheme } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export function GradientMeshBackground() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 0,
        overflow: "hidden",
      }}
    >
      {/* Base background fill */}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: isDark ? "#0F172A" : "#F0F9FF",
        }}
      />

      {/* Blob 1 — Cyan top-left */}
      <LinearGradient
        colors={
          isDark
            ? ["rgba(6,182,212,0.22)", "transparent"]
            : ["rgba(6,182,212,0.14)", "transparent"]
        }
        style={{
          position: "absolute",
          top: -80,
          left: -100,
          width: 380,
          height: 380,
          borderRadius: 190,
        }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Blob 2 — Indigo bottom-right */}
      <LinearGradient
        colors={
          isDark
            ? ["rgba(99,102,241,0.20)", "transparent"]
            : ["rgba(99,102,241,0.12)", "transparent"]
        }
        style={{
          position: "absolute",
          bottom: -100,
          right: -80,
          width: 360,
          height: 360,
          borderRadius: 180,
        }}
        start={{ x: 1, y: 1 }}
        end={{ x: 0, y: 0 }}
      />

      {/* Blob 3 — Violet center-top accent */}
      <LinearGradient
        colors={
          isDark
            ? ["rgba(139,92,246,0.14)", "transparent"]
            : ["rgba(139,92,246,0.08)", "transparent"]
        }
        style={{
          position: "absolute",
          top: 60,
          right: 20,
          width: 260,
          height: 260,
          borderRadius: 130,
        }}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
    </View>
  );
}
