import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, Switch,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { PresetCard } from '@/components/PresetCard';
import { ParamSlider } from '@/components/ParamSlider';
import { PRESETS, PARAM_RANGES } from '@/lib/types';
import { generateParamsForPreset, getDefaultParams } from '@/lib/presets';
import { UniqualizationParams, PresetLevel } from '@/lib/types';

const TABS = ['Геометрия', 'Цвет', 'Текстура', 'Звук'] as const;
type TabName = typeof TABS[number];

export default function SingleScreen() {
  const colors = useColors();
  const router = useRouter();
  const { uri, name, duration, width, height } = useLocalSearchParams<{
    uri: string; name: string; duration: string; width: string; height: string;
  }>();

  const [configMode, setConfigMode] = useState<'preset' | 'manual'>('preset');
  const [selectedPreset, setSelectedPreset] = useState<PresetLevel>('medium');
  const [params, setParams] = useState<UniqualizationParams>(getDefaultParams());
  const [activeTab, setActiveTab] = useState<TabName>('Геометрия');

  const handleRandomize = (preset: PresetLevel) => {
    setParams(generateParamsForPreset(preset));
  };

  const updateGeometry = (key: keyof typeof params.geometry, value: number | boolean) => {
    setParams(p => ({ ...p, geometry: { ...p.geometry, [key]: value } }));
  };
  const updateColor = (key: keyof typeof params.color, value: number) => {
    setParams(p => ({ ...p, color: { ...p.color, [key]: value } }));
  };
  const updateTexture = (key: keyof typeof params.texture, value: number) => {
    setParams(p => ({ ...p, texture: { ...p.texture, [key]: value } }));
  };
  const updateAudio = (key: keyof typeof params.audio, value: number) => {
    setParams(p => ({ ...p, audio: { ...p.audio, [key]: value } }));
  };

  const handleProcess = () => {
    const finalParams = configMode === 'preset' ? generateParamsForPreset(selectedPreset) : params;
    router.push({
      pathname: '/progress',
      params: {
        uri, name, duration, width, height,
        mode: 'single',
        preset: configMode === 'preset' ? selectedPreset : 'manual',
        copyCount: '1',
        paramsJson: JSON.stringify([finalParams]),
      },
    });
  };

  return (
    <ScreenContainer containerClassName="bg-background" className="bg-background">
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {/* Back */}
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.6 : 1 }]}
        >
          <IconSymbol name="chevron.left" size={22} color={colors.primary} />
          <Text style={[styles.backText, { color: colors.primary }]}>Назад</Text>
        </Pressable>

        <Text style={[styles.title, { color: colors.foreground }]}>Одна уникализация</Text>

        {/* Mode toggle */}
        <View style={[styles.toggleRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {(['preset', 'manual'] as const).map(mode => (
            <Pressable
              key={mode}
              onPress={() => setConfigMode(mode)}
              style={[
                styles.toggleBtn,
                configMode === mode && { backgroundColor: colors.primary },
              ]}
            >
              <Text style={[
                styles.toggleText,
                { color: configMode === mode ? '#fff' : colors.muted },
              ]}>
                {mode === 'preset' ? 'Пресет' : 'Ручная настройка'}
              </Text>
            </Pressable>
          ))}
        </View>

        {configMode === 'preset' ? (
          <>
            <Text style={[styles.sectionLabel, { color: colors.muted }]}>ВЫБЕРИТЕ ПРЕСЕТ</Text>
            {PRESETS.map(preset => (
              <PresetCard
                key={preset.id}
                preset={preset}
                selected={selectedPreset === preset.id}
                onSelect={() => setSelectedPreset(preset.id)}
              />
            ))}
          </>
        ) : (
          <>
            {/* Randomize button */}
            <View style={styles.randomizeRow}>
              <Text style={[styles.sectionLabel, { color: colors.muted }]}>ПАРАМЕТРЫ</Text>
              <View style={styles.randomizeBtns}>
                {(['soft', 'medium', 'hard'] as PresetLevel[]).map(p => (
                  <Pressable
                    key={p}
                    onPress={() => handleRandomize(p)}
                    style={({ pressed }) => [
                      styles.randomizeBtn,
                      { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                    ]}
                  >
                    <Text style={[styles.randomizeBtnText, { color: colors.foreground }]}>
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {/* Tabs */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
              <View style={styles.tabsRow}>
                {TABS.map(tab => (
                  <Pressable
                    key={tab}
                    onPress={() => setActiveTab(tab)}
                    style={[
                      styles.tab,
                      { borderColor: activeTab === tab ? colors.primary : colors.border },
                      activeTab === tab && { backgroundColor: colors.primary + '22' },
                    ]}
                  >
                    <Text style={[
                      styles.tabText,
                      { color: activeTab === tab ? colors.primary : colors.muted },
                    ]}>{tab}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            {/* Sliders */}
            <View style={[styles.slidersCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {activeTab === 'Геометрия' && (
                <>
                  <ParamSlider range={PARAM_RANGES.geometry.rotation} value={params.geometry.rotation} onChange={v => updateGeometry('rotation', v)} />
                  <ParamSlider range={PARAM_RANGES.geometry.zoom} value={params.geometry.zoom} onChange={v => updateGeometry('zoom', v)} />
                  <ParamSlider range={PARAM_RANGES.geometry.cropTop} value={params.geometry.cropTop} onChange={v => updateGeometry('cropTop', v)} />
                  <ParamSlider range={PARAM_RANGES.geometry.cropBottom} value={params.geometry.cropBottom} onChange={v => updateGeometry('cropBottom', v)} />
                  <ParamSlider range={PARAM_RANGES.geometry.cropLeft} value={params.geometry.cropLeft} onChange={v => updateGeometry('cropLeft', v)} />
                  <ParamSlider range={PARAM_RANGES.geometry.cropRight} value={params.geometry.cropRight} onChange={v => updateGeometry('cropRight', v)} />
                  <View style={styles.flipRow}>
                    <Text style={[styles.flipLabel, { color: colors.foreground }]}>Горизонтальное зеркало</Text>
                    <Switch
                      value={params.geometry.horizontalFlip}
                      onValueChange={v => updateGeometry('horizontalFlip', v)}
                      trackColor={{ true: colors.primary }}
                    />
                  </View>
                  {params.geometry.horizontalFlip && (
                    <Text style={[styles.flipWarning, { color: colors.warning }]}>
                      ⚠️ Зеркало инвертирует текст и логотипы в кадре
                    </Text>
                  )}
                </>
              )}
              {activeTab === 'Цвет' && (
                <>
                  <ParamSlider range={PARAM_RANGES.color.brightness} value={params.color.brightness} onChange={v => updateColor('brightness', v)} />
                  <ParamSlider range={PARAM_RANGES.color.contrast} value={params.color.contrast} onChange={v => updateColor('contrast', v)} />
                  <ParamSlider range={PARAM_RANGES.color.saturation} value={params.color.saturation} onChange={v => updateColor('saturation', v)} />
                  <ParamSlider range={PARAM_RANGES.color.gamma} value={params.color.gamma} onChange={v => updateColor('gamma', v)} />
                </>
              )}
              {activeTab === 'Текстура' && (
                <>
                  <ParamSlider range={PARAM_RANGES.texture.sharpness} value={params.texture.sharpness} onChange={v => updateTexture('sharpness', v)} />
                  <ParamSlider range={PARAM_RANGES.texture.noise} value={params.texture.noise} onChange={v => updateTexture('noise', v)} />
                  <ParamSlider range={PARAM_RANGES.texture.filmGrain} value={params.texture.filmGrain} onChange={v => updateTexture('filmGrain', v)} />
                  <ParamSlider range={PARAM_RANGES.texture.vignette} value={params.texture.vignette} onChange={v => updateTexture('vignette', v)} />
                </>
              )}
              {activeTab === 'Звук' && (
                <>
                  <ParamSlider range={PARAM_RANGES.audio.pitchShift} value={params.audio.pitchShift} onChange={v => updateAudio('pitchShift', v)} />
                  <ParamSlider range={PARAM_RANGES.audio.speed} value={params.audio.speed} onChange={v => updateAudio('speed', v)} />
                  <ParamSlider range={PARAM_RANGES.audio.volumeGain} value={params.audio.volumeGain} onChange={v => updateAudio('volumeGain', v)} />
                  <ParamSlider range={PARAM_RANGES.audio.eqTilt} value={params.audio.eqTilt} onChange={v => updateAudio('eqTilt', v)} />
                  <ParamSlider range={PARAM_RANGES.audio.ambientNoise} value={params.audio.ambientNoise} onChange={v => updateAudio('ambientNoise', v)} />
                </>
              )}
            </View>
          </>
        )}

        {/* Container params info */}
        <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.infoTitle, { color: colors.foreground }]}>🔧 Контейнер (авто)</Text>
          <Text style={[styles.infoText, { color: colors.muted }]}>
            Ре-энкод, рандомизация метаданных, микро-обрезка, вариация битрейта и GOP — применяются автоматически к каждому файлу.
          </Text>
        </View>

        {/* Process button */}
        <Pressable
          onPress={handleProcess}
          style={({ pressed }) => [
            styles.processBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <IconSymbol name="wand.and.stars" size={22} color="#fff" />
          <Text style={styles.processBtnText}>Обработать</Text>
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
  title: { fontSize: 22, fontWeight: '800', marginBottom: 20 },
  toggleRow: {
    flexDirection: 'row', borderRadius: 12, borderWidth: 1,
    padding: 4, marginBottom: 20, gap: 4,
  },
  toggleBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  toggleText: { fontSize: 14, fontWeight: '600' },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, marginBottom: 12 },
  randomizeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  randomizeBtns: { flexDirection: 'row', gap: 6 },
  randomizeBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },
  randomizeBtnText: { fontSize: 12, fontWeight: '600' },
  tabsScroll: { marginBottom: 12 },
  tabsRow: { flexDirection: 'row', gap: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  tabText: { fontSize: 13, fontWeight: '600' },
  slidersCard: { borderRadius: 16, borderWidth: 1, padding: 16, marginBottom: 16 },
  flipRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
  flipLabel: { fontSize: 14, fontWeight: '500' },
  flipWarning: { fontSize: 12, marginTop: 6, lineHeight: 16 },
  infoCard: { borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 20 },
  infoTitle: { fontSize: 14, fontWeight: '700', marginBottom: 6 },
  infoText: { fontSize: 12, lineHeight: 18 },
  processBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 16, borderRadius: 16,
  },
  processBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
