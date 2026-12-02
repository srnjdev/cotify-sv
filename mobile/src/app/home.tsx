import React from "react";
import { View, Pressable } from "react-native";
import { router } from "expo-router";
import { Shell, Header, T, C, Pill, Card, Button } from "../components/ui";
import { useStore } from "../state/store";
import { EmptyState } from "../components/EmptyState";
import { money, totals } from "../../../shared/domain";
export default function Home() {
  const s = useStore();
  const pending = s.quotes.some((q) => !q.synced);
  const month = new Date().toISOString().slice(0, 7);
  const issued = s.quotes.filter(
    (q) => !q.deleted && q.status === "Emitida" && q.updatedAt.startsWith(month),
  );
  const amounts = issued.reduce(
    (a, q) => {
      const t = totals(q.items);
      return {
        cost: a.cost + t.cost,
        profit: a.profit + t.profit,
        final: a.final + t.final,
      };
    },
    { cost: 0, profit: 0, final: 0 },
  );
  const recent = s.quotes
    .filter((q) => !q.deleted)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  return (
    <Shell tab="Inicio">
      <Header
        title={`Buen día, ${s.session?.user.name.split(" ")[0] ?? ""}`}
        subtitle="Resumen de tus trabajos y ganancias"
      />
      <View style={{ marginTop: 21 }}>
        <Pill
          title={
            s.syncing
              ? "●  Sincronizando"
              : s.online
                ? pending
                  ? "●  Pendientes"
                  : "●  Sincronizado"
                : "●  Sin conexión"
          }
          tone={s.online && !pending ? "green" : "amber"}
          width={137}
          onPress={() => (s.online ? void s.sync() : router.push("/offline"))}
        />
      </View>
      <Card
        style={{
          backgroundColor: C.ink,
          borderRadius: 20,
          height: recent ? 174 : 142,
          marginTop: 19,
          padding: 20,
          paddingTop: 24,
        }}
      >
        <T size={11} weight="semi" color="#b9c9e3">
          PRECIO FINAL · ESTE MES
        </T>
        <T
          size={recent ? 38 : 32}
          weight="bold"
          color="white"
          style={{ marginTop: recent ? 17 : 10, lineHeight: recent ? 46 : 38 }}
        >
          {money(amounts.final)}
        </T>
        <T size={12} color="#b9d6ff" style={{ marginTop: recent ? 13 : 8 }}>
          {issued.length === 0 ? (
            "Aún no has emitido cotizaciones"
          ) : (
            <>
              ↗ {issued.length}{" "}
              {issued.length === 1
                ? "cotización emitida"
                : "cotizaciones emitidas"}{" "}
              este mes
            </>
          )}
        </T>
      </Card>
      <View style={{ flexDirection: "row", gap: 14, marginTop: 19 }}>
        {[
          ["Costo de insumos", amounts.cost, C.ink],
          ["Ganancia neta", amounts.profit, C.green],
        ].map(([label, value, color]) => (
          <Card
            key={String(label)}
            style={{
              flex: 1,
              height: recent ? 110 : 86,
              padding: 15,
              paddingTop: 18,
            }}
          >
            <T size={12} color={C.muted}>
              {label}
            </T>
            <T
              size={21}
              weight="bold"
              color={String(color)}
              style={{ marginTop: 12 }}
            >
              {money(Number(value))}
            </T>
          </Card>
        ))}
      </View>
      <T
        size={19}
        weight="bold"
        style={{ marginTop: recent ? 36 : 24, lineHeight: 23 }}
      >
        Cotizaciones recientes
      </T>
      {recent ? (
        <Pressable
          onPress={() => {
            s.updateDraft(recent);
            router.push("/summary");
          }}
        >
          <Card
            style={{
              height: 76,
              marginTop: 12,
              borderRadius: 14,
              paddingTop: 15,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <T size={14} weight="semi" numberOfLines={1}>
                  {recent.title}
                </T>
                <T size={12} color={C.muted} style={{ marginTop: 9 }}>
                  {recent.client} ·{" "}
                  {new Date(recent.updatedAt).toLocaleDateString("es-SV", {
                    day: "numeric",
                    month: "short",
                  })}
                </T>
              </View>
              <T size={15} weight="bold" style={{ marginTop: 5 }}>
                {money(totals(recent.items).final)}
              </T>
            </View>
          </Card>
        </Pressable>
      ) : (
        <View style={{ marginTop: 12 }}>
          <EmptyState
            compact
            title="Tu primer trabajo empieza aquí"
            description="Agrega tu primer cliente y define sus insumos y mano de obra."
            action="Crear mi primera cotización"
            onAction={() => {
              s.startNew();
              router.replace("/new");
            }}
          />
        </View>
      )}
      {recent && (
        <Button
          title="+  Nueva cotización"
          onPress={() => {
            s.startNew();
            router.replace("/new");
          }}
          style={{ marginTop: 29 }}
        />
      )}
    </Shell>
  );
}
