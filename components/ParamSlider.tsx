import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { ParamRange } from '@/lib/types';
import { useColors } from '@/hooks/use-colors';

interface ParamSliderProps {
  range: ParamRange;
  value: number;
  onChange: (value: number) => void;
}

function roundToStep(value: number, step: number): number {
  return Math.round(value / step) * step;
}

export function ParamSlider({ range, value, onChange }: ParamSliderProps) {
  const colors = useColors();
  const [inputText, setInputText] = useState(value.toFixed(range.step < 0.01 ? 3 : 2));

  const handleSliderChange = (v: number) => {
    const rounded = roundToStep(v, range.step);
    const clamped = Math.max(range.min, Math.min(range.max, rounded));
    setInputText(clamped.toFixed(range.step < 0.01 ? 3 : 2));
    onChange(clamped);
  };

  const handleInputSubmit = () => {
    const parsed = parseFloat(inputText);
    if (!isNaN(parsed)) {
      const clamped = Math.max(range.min, Math.min(range.max, roundToStep(parsed, range.step)));
      setInputText(clamped.toFixed(range.step < 0.01 ? 3 : 2));
      onChange(clamped);
    } else {
      setInputText(value.toFixed(range.step < 0.01 ? 3 : 2));
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, { color: colors.foreground }]}>{range.label}</Text>
        <View style={[styles.inputContainer, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <TextInput
            style={[styles.input, { color: colors.foreground }]}
            value={inputText}
            onChangeText={setInputText}
            onBlur={handleInputSubmit}
            onSubmitEditing={handleInputSubmit}
            keyboardType="decimal-pad"
            returnKeyType="done"
            selectTextOnFocus
          />
          {range.unit && (
            <Text style={[styles.unit, { color: colors.muted }]}>{range.unit}</Text>
          )}
        </View>
      </View>
      <Slider
        style={styles.slider}
        minimumValue={range.min}
        maximumValue={range.max}
        step={range.step}
        value={value}
        onValueChange={handleSliderChange}
        minimumTrackTintColor={colors.primary}
        maximumTrackTintColor={colors.border}
        thumbTintColor={colors.primary}
      />
      <View style={styles.rangeLabels}>
        <Text style={[styles.rangeText, { color: colors.muted }]}>{range.min}</Text>
        <Text style={[styles.rangeText, { color: colors.muted }]}>{range.max}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minWidth: 70,
  },
  input: {
    fontSize: 13,
    fontWeight: '600',
    minWidth: 45,
    textAlign: 'right',
  },
  unit: {
    fontSize: 11,
    marginLeft: 3,
  },
  slider: {
    width: '100%',
    height: 36,
  },
  rangeLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  rangeText: {
    fontSize: 10,
  },
});

