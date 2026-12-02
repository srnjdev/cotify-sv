import React, { useState } from "react";
import { View, Alert } from "react-native";
import { router } from "expo-router";
import {
  Shell,
  Header,
  Card,
  T,
  C,
  Button,
  Row,
  styles,
} from "../components/ui";
import { useStore } from "../state/store";
import {
  totals,
  money,
  quoteContent,
  normalizeQuote,
} from "../../../shared/domain";
import { request } from "../state/api";
export default function Summary() {
  const s = useStore(),
    q = s.draft;
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  if (!q)
    return (
      <Shell tab="Nueva">
        <Header
          title="Revisar cotización"
          subtitle="Selecciona o crea una cotización"
        />
        <Button
          title="Ver cotizaciones"
          onPress={() => router.replace("/quotes")}
          style={{ marginTop: 30 }}
        />
      </Shell>
    );
  const t = totals(q.items);
  async function generate() {
    if (!q || !s.session) return;
    if (!q.items.length || !q.client.trim() || !q.title.trim()) {
      setError("Completa los datos y agrega al menos un ítem.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await s.save({ ...q, status: "Emitida" });
      const merged = await s.sync();
      if (
        !merged?.some(
          (x) =>
            x.id === q.id &&
            quoteContent(x) ===
              quoteContent(normalizeQuote({ ...q, status: "Emitida" })),
        )
      )
        throw Error(
          "No se pudo sincronizar esta versión. Revisa tus cotizaciones e intenta de nuevo.",
        );
      await request("/health");
      const response = await fetch(
        `${(await import("../state/api")).API_URL}/quotes/${encodeURIComponent(q.id)}/pdf`,
        {
          headers: { Authorization: `Bearer ${s.session.token}` },
          signal: AbortSignal.timeout(20000),
        },
      );
      if (!response.ok) {
        const b = await response.json();
        throw Error(b.error ?? "No se pudo generar el PDF.");
      }
      await response.arrayBuffer();
      router.push({ pathname: "/pdf", params: { id: q.id } });
    } catch (e) {
      setError((e as Error).message);
      s.setNotice(
        "Cotización guardada en este dispositivo. Puedes volver a intentarlo sin perder los datos.",
      );
    } finally {
      setBusy(false);
    }
  }
  function remove() {
    if (!q) return;
    Alert.alert(
      "Eliminar cotización",
      "Se eliminará de este dispositivo y del servidor. Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: () => {
            s.removeQuote(q.id);
            router.replace("/quotes");
          },
        },
      ],
    );
  }
  return (
    <Shell tab="Nueva">
      <Header
        title="Revisar cotización"
        subtitle="Paso 3 de 3 · Confirma los importes"
        back={() => router.back()}
      />
      <Card style={{ marginTop: 32, height: 97, paddingTop: 17 }}>
        <T size={16} weight="semi">
          {q.client}
        </T>
        <T size={12} color={C.muted} style={{ marginTop: 15 }}>
          {q.title} · {q.code || "Borrador local"}
        </T>
      </Card>
      <T size={18} weight="bold" style={{ marginTop: 32, lineHeight: 22 }}>
        Detalle del presupuesto
      </T>
      <Card style={{ height: 218, marginTop: 17, padding: 18, paddingTop: 22 }}>
        <Row label="Insumos · costo" value={money(t.cost)} />
        <View style={{ marginTop: 28 }}>
          <Row label="Insumos · venta" value={money(t.sale)} />
        </View>
        <View style={{ marginTop: 28 }}>
          <Row label="Mano de obra" value={money(t.work)} />
        </View>
        <View style={{ marginTop: 28 }}>
          <Row
            label="Ganancia neta"
            value={money(t.profit)}
            color={C.green}
            valueColor={C.green}
            weight="semi"
          />
        </View>
      </Card>
      <Card
        style={{
          height: 95,
          marginTop: 19,
          backgroundColor: C.ink,
          padding: 18,
        }}
      >
        <T size={12} color="#b9c9e3" weight="semi">
          PRECIO FINAL
        </T>
        <T size={28} color="white" weight="bold" style={{ marginTop: 9 }}>
          {money(t.final)}
        </T>
      </Card>
      {!!error && <T style={styles.error}>{error}</T>}
      <Button
        title="Generar cotización PDF"
        onPress={() => void generate()}
        busy={busy}
        style={{ marginTop: 28 }}
      />
      <Button
        title="Eliminar cotización"
        onPress={() => remove()}
        style={{ marginTop: 14, backgroundColor: "#C0392B" }}
      />
    </Shell>
  );
}
