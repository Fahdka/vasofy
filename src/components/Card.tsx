/**
 * Card — backward-compatible wrapper for GlassCard (default, simulated glass).
 * All existing usages continue working without changes.
 */
import React, { type ReactNode } from "react";
import { type ViewStyle } from "react-native";
import { GlassCard } from "@/components/GlassCard";

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: ViewStyle;
}

export function Card({ children, className: _className, style }: CardProps) {
  return (
    <GlassCard variant="default" useRealBlur={false} style={style}>
      {children}
    </GlassCard>
  );
}
