import React from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { Shell, Header, Card, T, C, Button } from "../components/ui";
import { EmptyState } from "../components/EmptyState";
import { useStore } from "../state/store";
export default function Offline() {
  const s = useStore(),
    pending = s.quotes.filter((q) => !q.synced && !q.deleted);
  return (
    <Shell tab="Cotizaciones">
      <Header
        title="Sin conexión"
        subtitle="Sigue trabajando; guardaremos tus cambios aquí."
      />
      <Card
        style={{
          height: 118,
          marginTop: 33,
          backgroundColor: C.cream,
          borderRadius: 17,
          padding: 18,
        }}
      >
        <T size={16} weight="semi" color="#8f5d12">
          ◉ Modo sin conexión
        </T>
        <T size={12} color={C.muted} style={{ marginTop: 17, lineHeight: 22 }}>
          Tus cotizaciones se guardan en el dispositivo{"\n"}y se sincronizarán
          al recuperar internet.
        </T>
      </Card>
      <T size={18} weight="bold" style={{ marginTop: 31, lineHeight: 22 }}>
        Pendientes de sincronización
      </T>
      <View style={{ gap: 12, marginTop: 16 }}>
        {pending.length ? (
          pending.map((q) => (
            <Card key={q.id} style={{ minHeight: 104, padding: 18 }}>
              <T size={15} weight="semi">
                {q.title}
              </T>
              <T size={12} color={C.muted} style={{ marginTop: 11 }}>
                {q.client} · Guardado en el dispositivo
              </T>
              <T
                size={12}
                weight="semi"
                color={C.amber}
                style={{ marginTop: 12 }}
              >
                ● Pendiente
              </T>
            </Card>
          ))
        ) : (
          <EmptyState
            compact
            kind="cloud"
            title="No hay cambios pendientes"
            description="Puedes seguir creando cotizaciones. Guardaremos tus cambios aquí y los enviaremos cuando vuelvas a tener conexión."
          />
        )}
      </View>
      <Card
        style={{
          height: 122,
          marginTop: 37,
          backgroundColor: C.pale,
          padding: 18,
        }}
      >
        <T size={15} weight="semi">
          PDF disponible al conectarte
        </T>
        <T size={12} color={C.muted} style={{ marginTop: 17, lineHeight: 23 }}>
          La generación del PDF requiere conexión.{"\n"}Podrás descargarlo
          cuando se sincronice.
        </T>
      </Card>
      <Button
        title="Continuar trabajando"
        onPress={() => router.replace("/quotes")}
        style={{ marginTop: 49 }}
      />
    </Shell>
  );
}
