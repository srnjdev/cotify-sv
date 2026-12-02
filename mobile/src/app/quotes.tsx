import React, { useState } from "react";
import { View, Pressable } from "react-native";
import { router } from "expo-router";
import { Shell, Header, T, C, Pill, Card, Field } from "../components/ui";
import { EmptyState } from "../components/EmptyState";
import { useStore } from "../state/store";
import { totals, money } from "../../../shared/domain";
export default function Quotes() {
  const s = useStore();
  const [filter, setFilter] = useState("Todas"),
    [search, setSearch] = useState("");
  const rows = s.quotes.filter(
    (q) =>
      !q.deleted &&
      (filter === "Todas" ||
        q.status === (filter === "Borradores" ? "Borrador" : "Emitida")) &&
      `${q.client} ${q.title}`
        .toLocaleLowerCase()
        .includes(search.toLocaleLowerCase()),
  );
  return (
    <Shell tab="Cotizaciones">
      <Header
        title="Cotizaciones"
        subtitle="Consulta tus trabajos y su estado"
      />
      <View style={{ flexDirection: "row", gap: 10, marginTop: 25 }}>
        {["Todas", "Borradores", "Emitidas"].map((f, i) => (
          <Pill
            key={f}
            title={f}
            width={[66, 91, 79][i]}
            active={filter === f}
            onPress={() => setFilter(f)}
          />
        ))}
      </View>
      <Field
        label="Buscar"
        placeholder="Cliente o nombre del trabajo"
        value={search}
        onChangeText={setSearch}
        style={{ marginTop: 22 }}
      />
      <View style={{ gap: 12, marginTop: 18 }}>
        {rows.map((q) => (
          <Pressable
            key={q.id}
            accessibilityRole="button"
            accessibilityLabel={`Abrir ${q.title}`}
            onPress={() => {
              s.updateDraft(q);
              router.push(q.status === "Emitida" ? "/summary" : "/new");
            }}
          >
            <Card style={{ height: 88, paddingTop: 15, borderRadius: 15 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <T size={14} weight="semi" style={{ flex: 1 }}>
                  {q.title}
                </T>
                <T size={14} weight="bold">
                  {money(totals(q.items).final)}
                </T>
              </View>
              <T size={12} color={C.muted} style={{ marginTop: 8 }}>
                {q.client}
              </T>
              <View style={{ marginTop: 5 }}>
                <Pill
                  title={q.synced ? q.status : "Pendiente"}
                  tone={
                    !q.synced
                      ? "blue"
                      : q.status === "Emitida"
                        ? "green"
                        : q.status === "Borrador"
                          ? "amber"
                          : "blue"
                  }
                />
              </View>
            </Card>
          </Pressable>
        ))}
      </View>
      {!rows.length && (
        <View style={{ marginTop: 18 }}>
          <EmptyState
            kind={search.trim() ? "search" : "document"}
            title={
              search.trim()
                ? "No encontramos coincidencias"
                : filter === "Borradores"
                  ? "Sin borradores"
                  : filter === "Emitidas"
                    ? "Aún no has emitido cotizaciones"
                    : "Aún no tienes cotizaciones"
            }
            description={
              search.trim()
                ? "Prueba con otro cliente o nombre del trabajo."
                : filter === "Todas"
                  ? "Agrega los datos de tu primer cliente y construye su presupuesto desde cero."
                  : "Tus cotizaciones aparecerán aquí cuando tengan este estado."
            }
            action={
              search.trim()
                ? "Limpiar búsqueda"
                : filter === "Todas"
                  ? "Crear mi primera cotización"
                  : "Ver todas"
            }
            onAction={() => {
              if (search.trim()) setSearch("");
              else if (filter !== "Todas") setFilter("Todas");
              else {
                s.startNew();
                router.replace("/new");
              }
            }}
          />
        </View>
      )}
    </Shell>
  );
}
