import React, { useEffect, useState, useMemo } from "react";
import { View, Text } from "react-native";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/Button";
import { useHydrationStore } from "@/store/hydrationStore";
import {
  selectTotalsByDate,
  selectBadgeEvalState,
} from "@/store/selectors";
import { evaluateBadges } from "@/features/achievements/badgeRules";
import { getTodayKey } from "@/utils/date";
import { strings } from "@/constants/strings";
import type { BadgeId } from "@/types";
import { Award } from "lucide-react-native";

export function BadgeEvaluator({ children }: { children: React.ReactNode }) {
  const logs = useHydrationStore((s) => s.logs);
  const targetHistory = useHydrationStore((s) => s.targetHistory);
  const unlockBadges = useHydrationStore((s) => s.unlockBadges);
  const hasHydrated = useHydrationStore((s) => s.hasHydrated);

  // Queue of newly unlocked badge IDs to present sequentially
  const [badgeQueue, setBadgeQueue] = useState<BadgeId[]>([]);

  // Current active badge to present is the first element in queue
  const activeBadge = badgeQueue[0] ?? null;

  const todayKey = getTodayKey();
  const totalsByDate = useMemo(() => selectTotalsByDate(logs), [logs]);

  useEffect(() => {
    if (!hasHydrated) return;

    const evalState = selectBadgeEvalState(
      logs,
      totalsByDate,
      targetHistory,
      todayKey,
    );

    const earned = evaluateBadges(evalState);
    const newlyAdded = unlockBadges(earned);

    if (newlyAdded.length > 0) {
      const handle = requestAnimationFrame(() => {
        setBadgeQueue((prev) => [...prev, ...newlyAdded]);
      });
      return () => cancelAnimationFrame(handle);
    }
  }, [logs, totalsByDate, targetHistory, todayKey, hasHydrated, unlockBadges]);

  const handleDismiss = () => {
    setBadgeQueue((prev) => prev.slice(1));
  };

  return (
    <>
      {children}

      <Modal
        visible={!!activeBadge}
        onClose={handleDismiss}
        title={strings.achievements.toastTitle}
      >
        {activeBadge && (
          <View className="items-center py-4">
            <View className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900 items-center justify-center mb-4">
              <Award size={36} color="#06B6D4" />
            </View>
            <Text className="text-xl font-sans-bold text-textPrimary dark:text-textPrimary-dark text-center mb-2">
              {
                strings.achievements[
                  activeBadge as keyof typeof strings.achievements
                ] as string
              }
            </Text>
            <Text className="text-sm font-sans text-textMuted dark:text-textMuted-dark text-center mb-6 px-2">
              {
                strings.achievements[
                  `${activeBadge}Desc` as keyof typeof strings.achievements
                ] as string
              }
            </Text>
            <Button
              title={strings.achievements.okButton}
              onPress={handleDismiss}
              style={{ width: "100%" }}
            />
          </View>
        )}
      </Modal>
    </>
  );
}
