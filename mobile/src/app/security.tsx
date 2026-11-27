import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Shell, Header, Field, Button, T, styles } from "../components/ui";
import { useStore } from "../state/store";
import { request } from "../state/api";
export default function Security() {
  const s = useStore();
  const [currentPassword, setCurrent] = useState(""),
    [password, setPassword] = useState(""),
    [confirm, setConfirm] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function change() {
    if (password.length < 8 || password !== confirm) {
      setError(
        "La nueva contraseña debe tener al menos 8 caracteres y coincidir con la confirmación.",
      );
      return;
    }
    setBusy(true);
    try {
      await request("/auth/password", s.session?.token, {
        currentPassword,
        password,
      });
      await s.logout();
      router.replace("/");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell tab="Perfil">
      <Header
        title="Seguridad"
        subtitle="Actualiza tu contraseña"
        back={() => router.back()}
      />
      <View style={{ marginTop: 32, gap: 18 }}>
        <Field
          label="Contraseña actual"
          value={currentPassword}
          onChangeText={setCurrent}
          secureTextEntry
        />
        <Field
          label="Nueva contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Field
          label="Confirmar contraseña"
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
        />
        {!!error && <T style={styles.error}>{error}</T>}
        <Button
          title="Actualizar contraseña"
          onPress={() => void change()}
          busy={busy}
        />
      </View>
    </Shell>
  );
}
