import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import {
  Shell,
  Header,
  Field,
  Button,
  T,
  styles,
  LinkText,
} from "../components/ui";
import { useStore } from "../state/store";
export default function Register() {
  const s = useStore();
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit() {
    if (!name.trim() || !email.includes("@") || password.length < 8) {
      setError(
        "Completa tu nombre, correo y una contraseña de al menos 8 caracteres.",
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      await s.authenticate("register", {
        name: name.trim(),
        email: email.trim(),
        password,
      });
      router.replace("/home");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell nav={false}>
      <Header
        title="Crear cuenta"
        subtitle="Tu próximo trabajo empieza aquí"
        back={() => router.back()}
      />
      <View style={{ gap: 18, marginTop: 42 }}>
        <Field
          label="Nombre completo"
          value={name}
          onChangeText={setName}
          autoComplete="name"
        />
        <Field
          label="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <Field
          label="Contraseña"
          placeholder="Al menos 8 caracteres"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="new-password"
        />
        {!!error && <T style={styles.error}>{error}</T>}
        <Button title="Crear cuenta" onPress={submit} busy={busy} />
        <LinkText onPress={() => router.replace("/")}>
          Ya tengo cuenta · Iniciar sesión
        </LinkText>
      </View>
    </Shell>
  );
}
