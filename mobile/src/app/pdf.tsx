import React, { useState } from "react";
import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import {
  Shell,
  Header,
  T,
  C,
  Button,
  Row,
  Pill,
  LinkText,
  styles,
} from "../components/ui";
import { useStore } from "../state/store";
import { totals, money, lineTotal } from "../../../shared/domain";
import { downloadPdf } from "../state/documents";
export default function Pdf() {
  const { id } = useLocalSearchParams<{ id: string }>(),
    s = useStore();
  const q = s.quotes.find((x) => x.id === id);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  if (!q)
    return (
      <Shell>
        <Header
          title="Documento no disponible"
          subtitle="Selecciona una cotización"
        />
        <Button
          title="Volver a cotizaciones"
          onPress={() => router.replace("/quotes")}
          style={{ marginTop: 30 }}
        />
      </Shell>
    );
  async function download(share = false) {
    if (!q || !s.session) return;
    setBusy(true);
    setError("");
    try {
      await downloadPdf(q, s.session.token, s.session.user.id, share);
      if (!share)
        s.setNotice(
          "PDF guardado. Puedes encontrarlo en Perfil → Documentos descargados.",
        );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Shell nav={false}>
      <Header
        title="Cotización lista"
        subtitle="PDF generado correctamente"
        back={() => router.replace("/quotes")}
      />
      <View
        style={{
          marginHorizontal: 25,
          marginTop: 40,
          minHeight: 405,
          backgroundColor: "white",
          borderRadius: 5,
          overflow: "hidden",
        }}
      >
        <View style={{ height: 70, backgroundColor: C.ink, padding: 21 }}>
          <T size={17} weight="bold" color="white">
            COTIFY SV
          </T>
        </View>
        <View style={{ padding: 21, paddingTop: 14 }}>
          <T size={11} weight="semi" color={C.muted}>
            COTIZACIÓN {q.code}
          </T>
          <T size={12} style={{ marginTop: 16 }}>
            Cliente: {q.client}
          </T>
          <T size={17} weight="bold" style={{ marginTop: 16 }}>
            {q.title}
          </T>
          <View
            style={{
              height: 1,
              backgroundColor: C.line,
              marginTop: 24,
              marginBottom: 20,
            }}
          />
          {q.items.map((i) => (
            <View
              key={i.id}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 10,
                marginBottom: 14,
                paddingRight: 58,
              }}
            >
              <T size={11} color={C.muted} style={{ flex: 1 }}>
                {i.name}
              </T>
              <T size={11} color={C.muted}>
                {money(lineTotal(i.saleCents, i.quantity))}
              </T>
            </View>
          ))}
          <View
            style={{
              height: 1,
              backgroundColor: C.line,
              marginTop: 11,
              marginBottom: 20,
            }}
          />
          <View style={{ paddingRight: 38 }}>
            <Row
              label="TOTAL"
              value={money(totals(q.items).final)}
              color={C.ink}
              weight="semi"
            />
          </View>
        </View>
      </View>
      <View style={{ alignSelf: "center", width: 137, marginTop: 27 }}>
        <Pill
          title={q.synced ? "●  Sincronizado" : "●  Pendiente"}
          tone={q.synced ? "green" : "amber"}
          width={137}
        />
      </View>
      {!!error && <T style={styles.error}>{error}</T>}
      <Button
        title="Descargar PDF"
        onPress={() => void download()}
        busy={busy}
        style={{ marginTop: 36 }}
      />
      <LinkText onPress={() => void download(true)} style={{ marginTop: 3 }}>
        Compartir con cliente ↗
      </LinkText>
    </Shell>
  );
}
