import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { PresetCard } from '@/components/PresetCard';
import { PRESETS, PresetLevel } from '@/lib/types';
import { generateBatchParams } from '@/lib/presets';

export default function BatchScreen() {
  const colors = useColors();
  const router = useRouter();
  const { uri, name, duration, width, height } = useLocalSearchParams<{
    uri: string; name: string; duration: string; width: string; height: string;
  }>();

  const [selectedPreset, setSelectedPreset] = useState<PresetLevel>('medium');
  const [copyCount, setCopyCount] = useState(3);

  const handleStart = () => {
    const batchParams = generateBatchParams(selectedPreset, copyCount);
    router.push({
      pathname: '/progress',
      params: {
        uri, name, duration, width, height,
        mode: 'batch',
        preset: selectedPreset,
        copyCount: String(copyCount),
        paramsJson: JSON.stringify(batchParams),
      },
    });
  };

  return (
    <ScreenContainer containerClassName="bg-background" className="bg-background">
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.6 : 1 }]}
        >
          <IconSymbol name="chevron.left" size={22} color={colors.primary} />
          <Text style={[styles.backText, { color: colors.primary }]}>Назад</Text>
        </Pressable>

        <Text style={[styles.title, { color: colors.foreground }]}>Множественная уникализация</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Каждая копия получит уникальный случайный набор параметров в рамках выбранного пресета.
        </Text>

        {/* Preset selector */}
        <Text style={[styles.sectionLabel, { color: colors.muted }]}>ПРЕСЕТ</Text>
        {PRESETS.map(preset => (
          <PresetCard
            key={preset.id}
            preset={preset}
            selected={selectedPreset === preset.id}
            onSelect={() => setSelectedPreset(preset.id)}
          />
        ))}

        {/* Copy count stepper */}
        <Text style={[styles.sectionLabel, { color: colors.muted }]}>КОЛИЧЕСТВО КОПИЙ</Text>
        <View style={[styles.stepperCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable
            onPress={() => setCopyCount(c => Math.max(2, c - 1))}
            style={({ pressed }) => [
              styles.stepperBtn,
              { backgroundColor: colors.border, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <IconSymbol name="minus" size={22} color={colors.foreground} />
          </Pressable>
          <View style={styles.stepperValue}>
            <Text style={[styles.stepperNum, { color: colors.foreground }]}>{copyCount}</Text>
            <Text style={[styles.stepperUnit, { color: colors.muted }]}>
              {copyCount === 1 ? 'копия' : copyCount < 5 ? 'копии' : 'копий'}
            </Text>
          </View>
          <Pressable
            onPress={() => setCopyCount(c => Math.min(10, c + 1))}
            style={({ pressed }) => [
              styles.stepperBtn,
              { backgroundColor: colors.primary, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <IconSymbol name="plus" size={22} color="#fff" />
          </Pressable>
        </View>

        {/* Info */}
        <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.infoText, { color: colors.muted }]}>
            🔧 Контейнерные параметры (ре-энкод, метаданные, битрейт, GOP) рандомизируются независимо для каждой копии.
          </Text>
          <Text style={[styles.infoText, { color: colors.muted, marginTop: 6 }]}>
            ✅ Встроенная проверка: если два набора параметров слишком похожи — система перегенерирует один из них.
          </Text>
        </View>

        {/* Start button */}
        <Pressable
          onPress={handleStart}
          style={({ pressed }) => [
            styles.startBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <IconSymbol name="wand.and.stars" size={22} color="#fff" />
          <Text style={styles.startBtnText}>Запустить ({copyCount} {copyCount < 5 ? 'копии' : 'копий'})</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 16 },
  backText: { fontSize: 16, fontWeight: '600' },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  subtitle: { fontSize: 14, lineHeight: 20, marginBottom: 24 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 12 },
  stepperCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 12, borderRadius: 16, borderWidth: 1, marginBottom: 20,
  },
  stepperBtn: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepperValue: { alignItems: 'center' },
  stepperNum: { fontSize: 40, fontWeight: '800', lineHeight: 44 },
  stepperUnit: { fontSize: 13 },
  infoCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 20 },
  infoText: { fontSize: 12, lineHeight: 18 },
  startBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 16, borderRadius: 16,
  },
  startBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
