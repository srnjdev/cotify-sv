import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import {
  Shell,
  Header,
  Pill,
  Field,
  Card,
  T,
  C,
  Button,
  styles,
} from "../components/ui";
import { useStore } from "../state/store";
export default function NewQuote() {
  const s = useStore(),
    [error, setError] = useState("");
  useEffect(() => {
    if (!s.draft && s.session) s.startNew();
  }, [s]);
  const q = s.draft;
  if (!q) return <Shell tab="Nueva" />;
  const patch = (v: Partial<typeof q>) =>
    s.updateDraft({ ...q, ...v, status: "Borrador" });
  async function next() {
    if (!q) return;
    if (!q.client.trim() || !q.title.trim()) {
      setError("Escribe el nombre del cliente y del trabajo.");
      return;
    }
    try {
      await s.save(q);
      router.push("/items");
    } catch {
      setError(
        "No se pudo guardar el borrador. Revisa el almacenamiento del dispositivo.",
      );
    }
  }
  return (
    <Shell tab="Nueva">
      <Header
        title="Nueva cotización"
        subtitle="Paso 1 de 3 · Datos y trabajo"
      />
      <View style={{ flexDirection: "row", gap: 8, marginTop: 23 }}>
        <Pill title="1  Datos" active width={94} />
        <Pill title="2  Ítems" width={82} onPress={() => void next()} />
        <Pill
          title="3  Resumen"
          width={108}
          onPress={() => {
            if (q.client.trim() && q.title.trim() && q.items.length)
              router.push("/summary");
            else setError("Completa los datos y agrega al menos un ítem.");
          }}
        />
      </View>
      <View style={{ marginTop: 27, gap: 14 }}>
        <Field
          label="Nombre del cliente"
          placeholder="Nombre completo o empresa"
          value={q.client}
          onChangeText={(client) => patch({ client })}
          maxLength={200}
        />
        <Field
          label="Nombre del trabajo"
          placeholder="Nombre del servicio"
          value={q.title}
          onChangeText={(title) => patch({ title })}
          maxLength={200}
        />
        <Field
          label="Teléfono (opcional)"
          placeholder="+503 XXXX XXXX"
          value={q.phone}
          onChangeText={(phone) => patch({ phone })}
          keyboardType="phone-pad"
          maxLength={40}
        />
        <Field
          label="Descripción"
          placeholder="Detalles y alcance del trabajo"
          value={q.description}
          onChangeText={(description) => patch({ description })}
          maxLength={2000}
        />
      </View>
      <Card
        style={{
          marginTop: 32,
          height: 90,
          backgroundColor: C.pale,
          borderRadius: 15,
          paddingTop: 18,
        }}
      >
        <T size={14} weight="semi">
          ◉ Listo para trabajar sin conexión
        </T>
        <T size={12} color={C.muted} style={{ marginTop: 13 }}>
          Guardaremos tus cambios en este dispositivo.
        </T>
      </Card>
      {!!error && <T style={styles.error}>{error}</T>}
      <Button
        title="Continuar a ítems  →"
        onPress={() => void next()}
        style={{ marginTop: 21 }}
      />
    </Shell>
  );
}
