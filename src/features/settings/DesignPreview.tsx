import React, { useState } from "react";
import { View, Text, ScrollView } from "react-native";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Chip } from "@/components/Chip";
import { ProgressBar } from "@/components/ProgressBar";
import { SegmentedControl } from "@/components/SegmentedControl";
import { EmptyState } from "@/components/EmptyState";
import { Snackbar } from "@/components/Snackbar";
import { Modal } from "@/components/Modal";
import { QuickAddCard } from "@/components/QuickAddCard";
import { GlassFill } from "@/components/GlassFill";
import { Droplet } from "lucide-react-native";

export function DesignPreviewScreen() {
  const [glassPercentage, setGlassPercentage] = useState(65);
  const [segmentedVal, setSegmentedVal] = useState("glass");
  const [modalVisible, setModalVisible] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);

  return (
    <ScrollView className="flex-1 bg-background dark:bg-background-dark p-4">
      <Text className="text-2xl font-sans-bold text-textPrimary dark:text-textPrimary-dark mb-6">
        Design System Preview
      </Text>

      {/* Hero Glass Fill Section */}
      <Card className="items-center py-6 mb-6">
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          GlassFill Component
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
      </Card>

      {/* Buttons Section */}
      <Card className="mb-6">
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          Buttons
        </Text>
        <View className="gap-3">
          <Button title="Primary Button" onPress={() => {}} variant="primary" />
          <Button title="Secondary Button" onPress={() => {}} variant="secondary" />
          <Button title="Ghost Button" onPress={() => {}} variant="ghost" />
          <Button title="Loading Button" onPress={() => {}} loading />
          <Button title="Disabled Button" onPress={() => {}} disabled />
        </View>
      </Card>

      {/* Chips Section */}
      <Card className="mb-6">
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
      </Card>

      {/* Progress Bar Section */}
      <Card className="mb-6">
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          ProgressBar
        </Text>
        <ProgressBar percent={glassPercentage} showLabel />
      </Card>

      {/* Segmented Control Section */}
      <Card className="mb-6">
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
      </Card>

      {/* Quick Add Cards */}
      <Card className="mb-6">
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          QuickAddCard
        </Text>
        <View className="flex-row justify-between">
          <QuickAddCard
            label="Gelas"
            ml={200}
            onPress={() => setSnackbarVisible(true)}
          />
          <QuickAddCard
            label="Botol"
            ml={600}
            onPress={() => setSnackbarVisible(true)}
          />
        </View>
      </Card>

      {/* Modals & Interactive Overlays */}
      <Card className="mb-12">
        <Text className="text-lg font-sans-semibold text-textPrimary dark:text-textPrimary-dark mb-4">
          Modal & Toast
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
      </Card>

      {/* Empty State Sample */}
      <Card className="mb-12">
        <EmptyState
          icon={<Droplet size={48} color="#06B6D4" />}
          title="Belum Ada Catatan"
          subtitle="Catatan minum airmu hari ini akan muncul di sini"
          actionLabel="Tambah Air"
          onAction={() => setSnackbarVisible(true)}
        />
      </Card>

      {/* Modal instance */}
      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title="Contoh Modal Sheet"
      >
        <Text className="text-textPrimary dark:text-textPrimary-dark font-sans my-4">
          Ini adalah modal bottom sheet reusable untuk Vasofy.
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
    </ScrollView>
  );
}
