import React, { useEffect } from "react";
import Feather from "@expo/vector-icons/Feather";
import { Stack, router, usePathname } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts } from "expo-font";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { StoreProvider, useStore } from "../state/store";
import { C, T } from "../components/ui";
void SplashScreen.preventAutoHideAsync().catch(() => {});
SplashScreen.setOptions({ duration: 250, fade: true });
function Routes() {
  const s = useStore(),
    path = usePathname();
  useEffect(() => {
    if (s.ready && !s.session && !["/", "/register"].includes(path))
      router.replace("/");
    if (s.ready && s.session && ["/", "/register"].includes(path))
      router.replace("/home");
  }, [s.ready, s.session, path]);
  useEffect(() => {
    if (s.ready) SplashScreen.hide();
  }, [s.ready]);
  if (!s.ready)
    return (
      <View
        style={{ flex: 1, justifyContent: "center", backgroundColor: C.bg }}
      >
        <ActivityIndicator color={C.blue} />
      </View>
    );
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "fade",
          contentStyle: { backgroundColor: C.bg },
        }}
      />
    </>
  );
}
export default function Layout() {
  const [loaded, error] = useFonts({
    ...Feather.font,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  useEffect(() => {
    if (error) SplashScreen.hide();
  }, [error]);
  if (error)
    return (
      <View style={{ padding: 32 }}>
        <T>No se pudo cargar la tipografía. Reinicia la app.</T>
      </View>
    );
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Routes />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
