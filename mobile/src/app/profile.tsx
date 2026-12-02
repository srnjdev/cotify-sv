import React from "react";
import { View, Pressable } from "react-native";
import { router } from "expo-router";
import { Shell, Header, Card, T, C } from "../components/ui";
import { useStore } from "../state/store";
export default function Profile() {
  const s = useStore(),
    u = s.session?.user;
  const pending = s.quotes.filter((q) => !q.synced && !q.deleted).length;
  return (
    <Shell tab="Perfil">
      <Header title="Mi perfil" subtitle="Configuración de cuenta y datos" />
      <Card
        style={{
          marginTop: 31,
          height: 112,
          padding: 17,
          flexDirection: "row",
          gap: 17,
          alignItems: "center",
        }}
      >
        <View
          style={{
            width: 70,
            height: 70,
            borderRadius: 35,
            backgroundColor: C.pale,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <T size={22} weight="bold" color={C.blue}>
            {u?.name
              .split(" ")
              .slice(0, 2)
              .map((n) => n[0])
              .join("")}
          </T>
        </View>
        <View style={{ flex: 1 }}>
          <T size={17} weight="bold" numberOfLines={1}>
            {u?.name}
          </T>
          <T size={12} color={C.muted} style={{ marginTop: 10 }}>
            Técnico de soporte
          </T>
          <T size={12} color={C.muted} style={{ marginTop: 7 }}>
            {u?.email}
          </T>
        </View>
      </Card>
      <T size={18} weight="bold" style={{ marginTop: 37, lineHeight: 22 }}>
        Sincronización
      </T>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sincronizar ahora"
        onPress={() => (s.online ? void s.sync() : router.push("/offline"))}
      >
        <Card
          style={{
            height: 110,
            marginTop: 14,
            backgroundColor: s.online && !pending ? C.mint : C.cream,
            padding: 18,
          }}
        >
          <T
            size={15}
            weight="semi"
            color={s.online && !pending ? C.green : C.amber}
          >
            {s.syncing
              ? "●  Sincronizando…"
              : s.online
                ? pending
                  ? `●  ${pending} por sincronizar`
                  : "●  Todo está actualizado"
                : "●  Sin conexión"}
          </T>
          <T size={12} color={C.muted} style={{ marginTop: 17 }}>
            Última sincronización:{" "}
            {s.lastSync
              ? new Date(s.lastSync).toLocaleTimeString("es-SV", {
                  hour: "numeric",
                  minute: "2-digit",
                })
              : "pendiente"}
          </T>
          <T size={11} color={C.muted} style={{ marginTop: 11 }}>
            Tus cotizaciones también se guardan sin internet.
          </T>
        </Card>
      </Pressable>
      <Card
        style={{
          marginTop: 27,
          height: 158,
          paddingHorizontal: 17,
          paddingVertical: 0,
        }}
      >
        {[
          ["Seguridad y contraseña", () => router.push("/security")],
          ["Documentos descargados", () => router.push("/documents")],
          ["Cerrar sesión", () => void s.logout()],
        ].map(([label, action], i) => (
          <Pressable
            key={String(label)}
            accessibilityRole="button"
            onPress={action as () => void}
            style={{
              height: i === 2 ? 40 : 56,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              borderBottomWidth: i < 2 ? 1 : 0,
              borderBottomColor: C.line,
              paddingRight: 46,
            }}
          >
            <T
              size={14}
              weight={i < 2 ? "medium" : "regular"}
              color={i === 2 ? C.muted : C.ink}
            >
              {String(label)}
            </T>
            <T size={14} color={i === 2 ? C.muted : C.ink}>
              ›
            </T>
          </Pressable>
        ))}
      </Card>
    </Shell>
  );
}
