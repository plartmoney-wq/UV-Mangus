import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function ModeScreen() {
  const colors = useColors();
  const router = useRouter();
  const { uri, name, duration, width, height } = useLocalSearchParams<{
    uri: string; name: string; duration: string; width: string; height: string;
  }>();

  const durationNum = parseFloat(duration ?? '0');

  const goSingle = () => {
    router.push({ pathname: '/single', params: { uri, name, duration, width, height } });
  };

  const goBatch = () => {
    router.push({ pathname: '/batch', params: { uri, name, duration, width, height } });
  };

  return (
    <ScreenContainer containerClassName="bg-background" className="bg-background">
      <View style={styles.container}>
        {/* Back button */}
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => [styles.backBtn, { opacity: pressed ? 0.6 : 1 }]}
        >
          <IconSymbol name="chevron.left" size={22} color={colors.primary} />
          <Text style={[styles.backText, { color: colors.primary }]}>Назад</Text>
        </Pressable>

        {/* Video info */}
        <View style={[styles.videoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.videoThumb, { backgroundColor: colors.border }]}>
            <IconSymbol name="film" size={36} color={colors.muted} />
          </View>
          <View style={styles.videoInfo}>
            <Text style={[styles.videoName, { color: colors.foreground }]} numberOfLines={2}>{name}</Text>
            <Text style={[styles.videoDuration, { color: colors.muted }]}>
              {durationNum.toFixed(1)} сек · {width}×{height}
            </Text>
          </View>
        </View>

        <Text style={[styles.title, { color: colors.foreground }]}>Режим уникализации</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>Выберите, сколько копий создать</Text>

        {/* Mode cards */}
        <Pressable
          onPress={goSingle}
          style={({ pressed }) => [
            styles.modeCard,
            { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View style={[styles.modeIcon, { backgroundColor: colors.primary + '22' }]}>
            <IconSymbol name="film" size={32} color={colors.primary} />
          </View>
          <View style={styles.modeText}>
            <Text style={[styles.modeName, { color: colors.foreground }]}>Одна уникализация</Text>
            <Text style={[styles.modeDesc, { color: colors.muted }]}>
              Создать 1 уникальную копию. Доступен ручной режим настройки параметров.
            </Text>
          </View>
          <IconSymbol name="chevron.right" size={20} color={colors.muted} />
        </Pressable>

        <Pressable
          onPress={goBatch}
          style={({ pressed }) => [
            styles.modeCard,
            { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View style={[styles.modeIcon, { backgroundColor: '#9B59FF22' }]}>
            <IconSymbol name="square.stack.fill" size={32} color="#9B59FF" />
          </View>
          <View style={styles.modeText}>
            <Text style={[styles.modeName, { color: colors.foreground }]}>Множественная (2–10 копий)</Text>
            <Text style={[styles.modeDesc, { color: colors.muted }]}>
              Создать до 10 уникальных копий с автоматической рандомизацией параметров.
            </Text>
          </View>
          <IconSymbol name="chevron.right" size={20} color={colors.muted} />
        </Pressable>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 20 },
  backText: { fontSize: 16, fontWeight: '600' },
  videoCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: 14, borderWidth: 1, marginBottom: 28,
  },
  videoThumb: {
    width: 60, height: 60, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  videoInfo: { flex: 1 },
  videoName: { fontSize: 14, fontWeight: '600', lineHeight: 18 },
  videoDuration: { fontSize: 12, marginTop: 3 },
  title: { fontSize: 22, fontWeight: '800', marginBottom: 6 },
  subtitle: { fontSize: 14, marginBottom: 20 },
  modeCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    padding: 16, borderRadius: 16, borderWidth: 1, marginBottom: 14,
  },
  modeIcon: { width: 56, height: 56, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  modeText: { flex: 1 },
  modeName: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  modeDesc: { fontSize: 13, lineHeight: 18 },
});
