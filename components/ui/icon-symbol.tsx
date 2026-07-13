// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolViewProps, SymbolWeight } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<string, ComponentProps<typeof MaterialIcons>["name"]>;

const MAPPING: IconMapping = {
  "house.fill": "home",
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "chevron.left": "chevron-left",
  "clock.fill": "history",
  "film": "movie",
  "square.stack.fill": "filter-none",
  "wand.and.stars": "auto-fix-high",
  "slider.horizontal.3": "tune",
  "checkmark.circle.fill": "check-circle",
  "square.and.arrow.down": "save-alt",
  "square.and.arrow.up": "share",
  "xmark.circle.fill": "cancel",
  "arrow.clockwise": "refresh",
  "plus": "add",
  "minus": "remove",
  "photo.on.rectangle": "photo-library",
  "play.fill": "play-arrow",
  "stop.fill": "stop",
  "info.circle": "info",
};

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: SymbolViewProps["name"];
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  const mappedName = MAPPING[name as string] ?? "help-outline";
  return <MaterialIcons color={color} size={size} name={mappedName} style={style} />;
}
