import React, { useState } from "react";
import Feather from "@expo/vector-icons/Feather";
import {
  View,
  Text,
  Pressable,
  TextInput,
  ScrollView,
  StyleSheet,
  Platform,
  KeyboardAvoidingView,
  useWindowDimensions,
  ActivityIndicator,
  type TextStyle,
  type ViewStyle,
  type TextInputProps,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, type Href } from "expo-router";
import { useStore } from "../state/store";
export const C = {
  bg: "#f5f7fb",
  ink: "#10233f",
  muted: "#63728a",
  blue: "#2667e8",
  pale: "#e9f0ff",
  green: "#138a61",
  mint: "#e4f7ef",
  amber: "#b57713",
  cream: "#fff3df",
  line: "#e3e9f1",
};
export function T({
  children,
  size = 13,
  weight = "regular",
  color = C.ink,
  style,
  numberOfLines,
}: {
  children: React.ReactNode;
  size?: number;
  weight?: "regular" | "medium" | "semi" | "bold";
  color?: string;
  style?: TextStyle;
  numberOfLines?: number;
}) {
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        {
          fontFamily: {
            regular: "Inter_400Regular",
            medium: "Inter_500Medium",
            semi: "Inter_600SemiBold",
            bold: "Inter_700Bold",
          }[weight],
          fontSize: size,
          color,
          includeFontPadding: false,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Button({
  title,
  onPress,
  secondary = false,
  busy = false,
  disabled = false,
  style,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  busy?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={busy || disabled}
      onPress={onPress}
      style={({ pressed }) => [
        {
          height: 52,
          borderRadius: 14,
          backgroundColor: secondary ? C.pale : C.blue,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed || disabled ? 0.65 : 1,
        },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={secondary ? C.blue : "white"} />
      ) : (
        <T size={15} weight="semi" color={secondary ? C.blue : "white"}>
          {title}
        </T>
      )}
    </Pressable>
  );
}
export function LinkText({
  children,
  onPress,
  style,
}: {
  children: React.ReactNode;
  onPress: () => void;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[{ minHeight: 44, justifyContent: "center" }, style]}
    >
      <T
        color={C.blue}
        size={13}
        weight="medium"
        style={{ textAlign: "center" }}
      >
        {children}
      </T>
    </Pressable>
  );
}
export function Field({
  label,
  style,
  secureTextEntry,
  ...props
}: TextInputProps & { label: string; style?: ViewStyle }) {
  const [show, setShow] = useState(false);
  return (
    <View style={style}>
      <T
        size={12}
        weight="medium"
        color={C.muted}
        style={{ lineHeight: 15, marginBottom: 9 }}
      >
        {label}
      </T>
      <View>
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={C.muted}
          secureTextEntry={secureTextEntry && !show}
          {...props}
          style={{
            height: 48,
            borderRadius: 12,
            backgroundColor: "white",
            paddingHorizontal: 14,
            paddingRight: secureTextEntry ? 46 : 14,
            paddingVertical: 0,
            fontFamily: "Inter_400Regular",
            fontSize: 14,
            color: C.ink,
            includeFontPadding: false,
          }}
        />
        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              show ? "Ocultar contraseña" : "Mostrar contraseña"
            }
            hitSlop={8}
            onPress={() => setShow((v) => !v)}
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              height: 48,
              width: 46,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Feather
              name={show ? "eye-off" : "eye"}
              size={20}
              color={C.muted}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
}
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
}) {
  return (
    <View
      style={[
        { backgroundColor: "white", borderRadius: 16, padding: 16 },
        style,
      ]}
    >
      {children}
    </View>
  );
}
export function Pill({
  title,
  active = false,
  tone = "blue",
  onPress,
  width,
}: {
  title: string;
  active?: boolean;
  tone?: "blue" | "green" | "amber";
  onPress?: () => void;
  width?: number;
}) {
  const color =
    tone === "green" ? C.green : tone === "amber" ? C.amber : C.blue;
  const bg = tone === "green" ? C.mint : tone === "amber" ? C.cream : C.pale;
  return (
    <Pressable
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={{
        height: 28,
        borderRadius: 14,
        backgroundColor: active ? C.blue : bg,
        paddingHorizontal: 10,
        justifyContent: "center",
        width,
        alignSelf: "flex-start",
      }}
    >
      <T size={11} weight="semi" color={active ? "white" : color}>
        {title}
      </T>
    </Pressable>
  );
}
export function Header({
  title,
  subtitle,
  back,
}: {
  title: string;
  subtitle: string;
  back?: () => void;
}) {
  return (
    <View style={{ paddingTop: 9, height: 123 }}>
      <Pressable
        accessibilityLabel={back ? "Volver" : "Ir a inicio"}
        onPress={back ?? (() => router.replace("/home"))}
      >
        <T size={22} weight="bold" color={C.blue}>
          cotify
        </T>
      </Pressable>
      <T
        size={26}
        weight="bold"
        numberOfLines={1}
        style={{ marginTop: 33, lineHeight: 32 }}
      >
        {title}
      </T>
      <T size={13} color={C.muted} style={{ marginTop: 6, lineHeight: 16 }}>
        {subtitle}
      </T>
    </View>
  );
}
export function Row({
  label,
  value,
  color = C.muted,
  valueColor = C.ink,
  weight = "regular",
}: {
  label: string;
  value: string;
  color?: string;
  valueColor?: string;
  weight?: "regular" | "semi";
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
      }}
    >
      <T color={color} weight={weight} style={{ flexShrink: 1 }}>
        {label}
      </T>
      <T weight="semi" color={valueColor} style={{ width: 69 }}>
        {value}
      </T>
    </View>
  );
}
export function Shell({
  children,
  tab,
  nav = true,
}: {
  children?: React.ReactNode;
  tab?: string;
  nav?: boolean;
}) {
  const { height } = useWindowDimensions(),
    insets = useSafeAreaInsets(),
    s = useStore();
  const top = Platform.OS === "web" ? 22 : insets.top;
  const bottom = nav ? 70 + insets.bottom : insets.bottom;
  const links: [string, Href, React.ComponentProps<typeof Feather>["name"]][] =
    [
      ["Inicio", "/home", "home"],
      ["Cotizaciones", "/quotes", "file-text"],
      ["Nueva", "/new", "plus-circle"],
      ["Perfil", "/profile", "user"],
    ];
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View
        style={{
          width: "100%",
          maxWidth: 480,
          flex: 1,
          alignSelf: "center",
          backgroundColor: C.bg,
        }}
      >
        {Platform.OS === "web" ? (
          <View
            style={{
              height: 22,
              backgroundColor: "white",
              flexDirection: "row",
              justifyContent: "space-between",
              paddingHorizontal: 25,
              paddingTop: 5,
            }}
          >
            <T size={11} weight="semi">
              9:41
            </T>
            <T size={11}>● Wi-Fi ▰</T>
          </View>
        ) : (
          <View style={{ height: top, backgroundColor: "white" }} />
        )}
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: 24,
              minHeight: Math.max(0, height - top - bottom),
              paddingBottom: nav ? 17 : 30,
            }}
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
        {nav && (
          <View
            style={{
              height: bottom,
              paddingBottom: insets.bottom,
              backgroundColor: "white",
              flexDirection: "row",
              alignItems: "flex-start",
            }}
          >
            {links.map(([label, path, icon]) => (
              <Pressable
                key={label}
                accessibilityRole="tab"
                accessibilityLabel={label}
                aria-selected={tab === label}
                accessibilityState={{ selected: tab === label }}
                onPress={() => {
                  if (label === "Nueva") s.startNew();
                  router.replace(path);
                }}
                style={{
                  height: 70,
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  paddingBottom: 2,
                }}
              >
                <View
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  aria-hidden
                  style={{
                    width: 46,
                    height: 30,
                    borderRadius: 15,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: tab === label ? C.pale : "transparent",
                  }}
                >
                  <Feather
                    name={icon}
                    size={22}
                    color={tab === label ? C.blue : C.muted}
                    accessible={false}
                  />
                </View>
                <T
                  size={11}
                  color={tab === label ? C.blue : C.muted}
                  weight={tab === label ? "semi" : "regular"}
                  style={{ lineHeight: 14 }}
                >
                  {label}
                </T>
              </Pressable>
            ))}
          </View>
        )}
        {s.notice !== "" && (
          <Pressable
            accessibilityLabel="Cerrar aviso"
            onPress={() => s.setNotice("")}
            style={{
              position: "absolute",
              bottom: bottom + 8,
              left: 16,
              right: 16,
              padding: 14,
              backgroundColor: C.ink,
              borderRadius: 12,
            }}
          >
            <T color="white" size={12}>
              {s.notice} ×
            </T>
          </Pressable>
        )}
      </View>
    </View>
  );
}
export const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  error: {
    color: "#b42318",
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 10,
  },
});
