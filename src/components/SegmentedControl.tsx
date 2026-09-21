import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import * as Haptics from "expo-haptics";

interface Segment {
  label: string;
  value: string;
}

interface SegmentedControlProps {
  segments: Segment[];
  selected: string;
  onSelect: (value: string) => void;
}

export function SegmentedControl({
  segments,
  selected,
  onSelect,
}: SegmentedControlProps) {
  const handleSelect = (value: string) => {
    Haptics.selectionAsync();
    onSelect(value);
  };

  return (
    <View className="flex-row bg-primary-100 dark:bg-primary-900 rounded-xl p-1">
      {segments.map((seg) => {
        const isActive = seg.value === selected;
        return (
          <TouchableOpacity
            key={seg.value}
            className={`flex-1 items-center py-2 rounded-lg ${
              isActive
                ? "bg-primary dark:bg-primary-400"
                : "bg-transparent"
            }`}
            activeOpacity={0.7}
            onPress={() => handleSelect(seg.value)}
          >
            <Text
              className={`text-sm font-sans-semibold ${
                isActive
                  ? "text-white"
                  : "text-textMuted dark:text-textMuted-dark"
              }`}
            >
              {seg.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
