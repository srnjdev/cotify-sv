import React, { useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Shell, T, Field, Button, LinkText, C, styles } from "../components/ui";
import { useStore } from "../state/store";
export default function Login() {
  const s = useStore();
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function login() {
    setError("");
    if (!email.includes("@") || password.length < 8) {
      setError(
        "Ingresa un correo válido y una contraseña de al menos 8 caracteres.",
      );
      return;
    }
    setBusy(true);
    try {
      await s.authenticate("login", { email: email.trim(), password });
      router.replace("/home");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell nav={false}>
      <View style={{ alignItems: "center", marginTop: 113 }}>
        <View
          style={{
            width: 120,
            height: 120,
            borderRadius: 28,
            backgroundColor: C.blue,
            justifyContent: "center",
            alignItems: "center",
            paddingTop: 14,
            paddingRight: 6,
          }}
        >
          <T size={65} weight="bold" color="white">
            C
          </T>
        </View>
        <T size={32} weight="bold" style={{ marginTop: 29, lineHeight: 39 }}>
          Cotify SV
        </T>
        <T
          size={15}
          color={C.muted}
          style={{ marginTop: 8, lineHeight: 19, textAlign: "center" }}
        >
          Cotizaciones claras, estés donde estés.
        </T>
      </View>
      <View style={{ marginTop: 66 }}>
        <Field
          label="Correo electrónico"
          placeholder="tu@correo.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <Field
          label="Contraseña"
          placeholder="Ingresa tu contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          style={{ marginTop: 14 }}
        />
        {!!error && <T style={styles.error}>{error}</T>}
        <Button
          title="Iniciar sesión"
          busy={busy}
          onPress={login}
          style={{ marginTop: 41 }}
        />
        <LinkText
          onPress={() =>
            s.setNotice(
              "Para recuperar el acceso, contacta al administrador. Puedes cambiar tu contraseña desde Perfil si tienes una sesión activa.",
            )
          }
          style={{ marginTop: 4 }}
        >
          ¿Olvidaste tu contraseña?
        </LinkText>
        <LinkText
          onPress={() => router.push("/register")}
          style={{ marginTop: 33 }}
        >
          <T size={13} color={C.muted}>
            ¿Nuevo en Cotify? Crear cuenta
          </T>
        </LinkText>
      </View>
    </Shell>
  );
}
