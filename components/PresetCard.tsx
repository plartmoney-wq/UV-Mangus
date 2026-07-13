import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { PresetInfo } from '@/lib/types';
import { useColors } from '@/hooks/use-colors';

interface PresetCardProps {
  preset: PresetInfo;
  selected: boolean;
  onSelect: () => void;
}

export function PresetCard({ preset, selected, onSelect }: PresetCardProps) {
  const colors = useColors();

  const strengthColors = ['#22C55E', '#F59E0B', '#EF4444'];
  const strengthIndex = preset.id === 'soft' ? 0 : preset.id === 'medium' ? 1 : 2;
  const accentColor = strengthColors[strengthIndex];

  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: selected ? colors.primary : colors.border,
          borderWidth: selected ? 2 : 1,
          opacity: pressed ? 0.85 : 1,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.name, { color: colors.foreground }]}>{preset.name}</Text>
        {selected && (
          <View style={[styles.selectedBadge, { backgroundColor: colors.primary }]}>
            <Text style={styles.selectedBadgeText}>✓</Text>
          </View>
        )}
      </View>
      <Text style={[styles.description, { color: colors.muted }]}>{preset.description}</Text>
      <View style={styles.strengthRow}>
        <Text style={[styles.strengthLabel, { color: colors.muted }]}>{preset.strengthLabel}</Text>
      </View>
      <View style={[styles.strengthTrack, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.strengthFill,
            { width: `${preset.strengthValue * 100}%` as any, backgroundColor: accentColor },
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  selectedBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  strengthRow: {
    marginBottom: 4,
  },
  strengthLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  strengthTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  strengthFill: {
    height: 4,
    borderRadius: 2,
  },
});
