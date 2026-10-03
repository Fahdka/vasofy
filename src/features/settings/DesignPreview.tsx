import React, { useState } from "react";
import { View, Text } from "react-native";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/Button";
import { GlassCard } from "@/components/GlassCard";
import { Chip } from "@/components/Chip";
import { ProgressBar } from "@/components/ProgressBar";
import { SegmentedControl } from "@/components/SegmentedControl";
import { EmptyState } from "@/components/EmptyState";
import { Snackbar } from "@/components/Snackbar";
import { Modal } from "@/components/Modal";
import { QuickAddCard } from "@/components/QuickAddCard";
import { GlassFill } from "@/components/GlassFill";
import { Droplet } from "lucide-react-native";
import { GlassIcon } from "@/components/icons/GlassIcon";
import { BottleSmallIcon } from "@/components/icons/BottleSmallIcon";
import { BottleMediumIcon } from "@/components/icons/BottleMediumIcon";
import { TumblerIcon } from "@/components/icons/TumblerIcon";
import { CustomIcon } from "@/components/icons/CustomIcon";

export function DesignPreviewScreen() {
  const [glassPercentage, setGlassPercentage] = useState(65);
  const [segmentedVal, setSegmentedVal] = useState("glass");
  const [modalVisible, setModalVisible] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);

  return (
    <Screen scrollable>
      <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-6">
        Design System & Glassmorphism Preview
      </Text>

      {/* Hero Glass Fill Section */}
      <GlassCard variant="elevated" useRealBlur={true} style={{ alignItems: "center", paddingVertical: 24, marginBottom: 24 }}>
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          GlassFill Component (Elevated Real Blur)
        </Text>
        <GlassFill
          percentage={glassPercentage}
          currentMl={Math.round((glassPercentage / 100) * 2000)}
          targetMl={2000}
        />
        <View className="flex-row items-center justify-around w-full mt-6">
          <Button
            title="- 15%"
            variant="secondary"
            size="sm"
            onPress={() => setGlassPercentage((p) => Math.max(0, p - 15))}
          />
          <Button
            title="+ 15%"
            variant="primary"
            size="sm"
            onPress={() => setGlassPercentage((p) => Math.min(100, p + 15))}
          />
        </View>
      </GlassCard>

      {/* GlassCard Variants Showcase */}
      <View className="mb-6 gap-3">
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark">
          GlassCard Intensity Variants
        </Text>
        <GlassCard variant="elevated" useRealBlur={false}>
          <Text className="text-sm font-sans-bold text-textPrimary dark:text-textPrimary-dark">
            Elevated Variant (Simulated Glass)
          </Text>
          <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-1">
            Strongest glass opacity, top-left directional light rim, primary ambient shadow.
          </Text>
        </GlassCard>
        <GlassCard variant="default" useRealBlur={false}>
          <Text className="text-sm font-sans-bold text-textPrimary dark:text-textPrimary-dark">
            Default Variant
          </Text>
          <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-1">
            Standard glass card layout for main dashboard cards and charts.
          </Text>
        </GlassCard>
        <GlassCard variant="subtle" useRealBlur={false}>
          <Text className="text-sm font-sans-bold text-textPrimary dark:text-textPrimary-dark">
            Subtle Variant
          </Text>
          <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-1">
            Lightweight glass transparency for secondary info and nested list containers.
          </Text>
        </GlassCard>
      </View>

      {/* Custom Container SVG Icons Showcase */}
      <GlassCard variant="default" style={{ marginBottom: 24 }}>
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          Custom SVG Container Icons
        </Text>
        <View className="flex-row items-center justify-around py-2">
          <View className="items-center">
            <GlassIcon size={32} color="#06B6D4" strokeWidth={1.8} />
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-1">Gelas (200ml)</Text>
          </View>
          <View className="items-center">
            <BottleSmallIcon size={32} color="#06B6D4" strokeWidth={1.8} />
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-1">Botol K (330ml)</Text>
          </View>
          <View className="items-center">
            <BottleMediumIcon size={32} color="#06B6D4" strokeWidth={1.8} />
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-1">Botol S (600ml)</Text>
          </View>
          <View className="items-center">
            <TumblerIcon size={32} color="#06B6D4" strokeWidth={1.8} />
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-1">Tumbler (1L)</Text>
          </View>
          <View className="items-center">
            <CustomIcon size={32} color="#06B6D4" strokeWidth={1.8} />
            <Text className="text-xs font-sans text-textMuted dark:text-textMuted-dark mt-1">Kustom</Text>
          </View>
        </View>
      </GlassCard>

      {/* Buttons Section */}
      <GlassCard variant="default" style={{ marginBottom: 24 }}>
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          Buttons (Interactive Reanimated Spring Scale)
        </Text>
        <View className="gap-3">
          <Button title="Primary Button" onPress={() => {}} variant="primary" />
          <Button title="Secondary Button" onPress={() => {}} variant="secondary" />
          <Button title="Ghost Button" onPress={() => {}} variant="ghost" />
          <Button title="Loading Button" onPress={() => {}} loading />
          <Button title="Disabled Button" onPress={() => {}} disabled />
        </View>
      </GlassCard>

      {/* Chips Section */}
      <GlassCard variant="default" style={{ marginBottom: 24 }}>
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          Chips
        </Text>
        <View className="flex-row flex-wrap gap-2">
          <Chip label="Default" variant="default" />
          <Chip label="Success" variant="success" />
          <Chip label="Warning" variant="warning" />
          <Chip label="Danger" variant="danger" />
          <Chip label="Accent" variant="accent" />
        </View>
      </GlassCard>

      {/* Progress Bar Section */}
      <GlassCard variant="default" style={{ marginBottom: 24 }}>
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          ProgressBar
        </Text>
        <ProgressBar percent={glassPercentage} showLabel />
      </GlassCard>

      {/* Segmented Control Section */}
      <GlassCard variant="default" style={{ marginBottom: 24 }}>
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          SegmentedControl
        </Text>
        <SegmentedControl
          segments={[
            { label: "Gelas", value: "glass" },
            { label: "Botol", value: "bottle" },
            { label: "Tumbler", value: "tumbler" },
          ]}
          selected={segmentedVal}
          onSelect={setSegmentedVal}
        />
      </GlassCard>

      {/* Quick Add Cards */}
      <GlassCard variant="default" style={{ marginBottom: 24 }}>
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          QuickAddCard
        </Text>
        <View className="flex-row justify-between gap-3">
          <View style={{ flex: 1 }}>
            <QuickAddCard
              label="Gelas"
              ml={200}
              containerType="glass"
              onPress={() => setSnackbarVisible(true)}
            />
          </View>
          <View style={{ flex: 1 }}>
            <QuickAddCard
              label="Botol Sedang"
              ml={600}
              containerType="mediumBottle"
              onPress={() => setSnackbarVisible(true)}
            />
          </View>
        </View>
      </GlassCard>

      {/* Modals & Interactive Overlays */}
      <GlassCard variant="default" style={{ marginBottom: 24 }}>
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          Modal & Floating Action Button (FAB)
        </Text>
        <View className="gap-3">
          <Button
            title="Buka Modal Bottom Sheet"
            variant="secondary"
            onPress={() => setModalVisible(true)}
          />
          <Button
            title="Tampilkan Toast Snackbar"
            variant="primary"
            onPress={() => setSnackbarVisible(true)}
          />
        </View>
      </GlassCard>

      {/* Empty State Sample */}
      <GlassCard variant="subtle" style={{ marginBottom: 32 }}>
        <EmptyState
          icon={<Droplet size={48} color="#06B6D4" />}
          title="Belum Ada Catatan"
          subtitle="Catatan minum airmu hari ini akan muncul di sini"
          actionLabel="Tambah Air"
          onAction={() => setSnackbarVisible(true)}
        />
      </GlassCard>

      {/* Modal instance */}
      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title="Contoh Modal Sheet Glassmorphism"
      >
        <Text className="text-textPrimary dark:text-textPrimary-dark font-sans my-4">
          Ini adalah modal bottom sheet reusable dengan frosted glass background BlurView.
        </Text>
        <Button
          title="Tutup Modal"
          onPress={() => setModalVisible(false)}
        />
      </Modal>

      {/* Snackbar instance */}
      <Snackbar
        visible={snackbarVisible}
        message="+200 ml air berhasil ditambahkan"
        undoLabel="URUNGKAN"
        onUndo={() => setSnackbarVisible(false)}
        onDismiss={() => setSnackbarVisible(false)}
      />
    </Screen>
  );
}
