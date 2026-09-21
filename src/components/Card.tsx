import React, { type ReactNode } from "react";
import { View, type ViewStyle } from "react-native";

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: ViewStyle;
}

export function Card({ children, className = "", style }: CardProps) {
  return (
    <View
      className={`bg-surface dark:bg-surface-dark rounded-xl p-4 shadow-card border border-border dark:border-border-dark ${className}`}
      style={style}
    >
      {children}
    </View>
  );
}
