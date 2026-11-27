import React, { useEffect, useState } from "react";
import { Pressable, Platform, View } from "react-native";
import { router } from "expo-router";
import { Shell, Header, Card, T, C } from "../components/ui";
import { EmptyState } from "../components/EmptyState";
import { useStore } from "../state/store";
import { localDocuments, shareLocal } from "../state/documents";
export default function Documents() {
  const s = useStore(),
    [docs, setDocs] = useState<{ name: string; uri: string }[]>([]);
  useEffect(() => {
    if (s.session) void localDocuments(s.session.user.id).then(setDocs);
  }, [s.session]);
  return (
    <Shell tab="Perfil">
      <Header
        title="Mis documentos"
        subtitle="Cotizaciones PDF guardadas en este dispositivo"
        back={() => router.back()}
      />
      {docs.map((d) => (
        <Pressable
          key={d.uri}
          onPress={() =>
            void shareLocal(d.uri).catch((e) => s.setNotice(e.message))
          }
        >
          <Card style={{ marginTop: 18 }}>
            <T weight="semi">{d.name}</T>
            <T size={12} color={C.blue} style={{ marginTop: 12 }}>
              Abrir / compartir ↗
            </T>
          </Card>
        </Pressable>
      ))}
      {!docs.length && (
        <View style={{ marginTop: 32 }}>
          <EmptyState
            title={
              Platform.OS === "web"
                ? "Tus PDF, listos para descargar"
                : "Todavía no hay documentos"
            }
            description={
              Platform.OS === "web"
                ? "Genera una cotización para descargar su PDF. Los archivos se guardarán en las descargas de tu navegador."
                : "Emite y descarga una cotización para guardar su PDF en este dispositivo, incluso sin conexión."
            }
            action="Ver cotizaciones"
            onAction={() => router.replace("/quotes")}
          />
        </View>
      )}
    </Shell>
  );
}
