import React, { useState } from "react";
import {
  View,
  Pressable,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import * as Crypto from "expo-crypto";
import {
  Shell,
  Header,
  Pill,
  Card,
  T,
  C,
  Button,
  Row,
  Field,
  LinkText,
  styles,
} from "../components/ui";
import { EmptyState } from "../components/EmptyState";
import { useStore } from "../state/store";
import {
  type Item,
  totals,
  money,
  lineTotal,
  itemFinancials,
} from "../../../shared/domain";
export default function Items() {
  const s = useStore(),
    q = s.draft;
  const [kind, setKind] = useState<"material" | "labor">("material"),
    [editing, setEditing] = useState<Item | null>(null),
    [open, setOpen] = useState(false),
    [name, setName] = useState(""),
    [quantity, setQuantity] = useState("1"),
    [unit, setUnit] = useState("ud"),
    [cost, setCost] = useState(""),
    [sale, setSale] = useState(""),
    [error, setError] = useState(""),
    [percent, setPercent] = useState("40");
  if (!q)
    return (
      <Shell tab="Nueva">
        <Header
          title="Ítems del trabajo"
          subtitle="Primero agrega los datos del cliente"
        />
        <Button
          title="Agregar datos"
          onPress={() => router.replace("/new")}
          style={{ marginTop: 30 }}
        />
      </Shell>
    );
  const total = totals(q.items),
    rows = q.items.filter((i) => i.kind === kind);
  function edit(i?: Item) {
    setEditing(i ?? null);
    setName(i?.name ?? "");
    setQuantity(String(i?.quantity ?? 1));
    setUnit(i?.unit ?? (kind === "labor" ? "servicio" : "ud"));
    setCost(i ? String(i.costCents / 100) : "");
    setSale(i ? String(i.saleCents / 100) : "");
    setPercent(
      i && i.costCents
        ? String(
            Math.round(((i.saleCents - i.costCents) / i.costCents) * 10000) /
              100,
          )
        : "40",
    );
    setError("");
    setOpen(true);
  }
  function add() {
    if (!q) return;
    if (!editing && q.items.length >= 200) {
      setError("La cotización admite hasta 200 ítems.");
      return;
    }
    const qty = Number(quantity.replace(",", ".")),
      c = Number(cost.replace(",", ".")),
      v = Number(sale.replace(",", "."));
    if (
      !name.trim() ||
      !unit.trim() ||
      !quantity.trim() ||
      !sale.trim() ||
      !/^\d+(?:[.,]\d{1,2})?$/.test(sale.trim()) ||
      (cost.trim() !== "" && !/^\d+(?:[.,]\d{1,2})?$/.test(cost.trim())) ||
      Math.max(c, v) * 100 * qty > 1e12 ||
      !Number.isFinite(qty) ||
      !Number.isFinite(c) ||
      !Number.isFinite(v) ||
      qty <= 0 ||
      qty > 1e6 ||
      c < 0 ||
      v < 0 ||
      c > 1e7 ||
      v > 1e7
    ) {
      setError("Ingresa nombre, unidad, cantidad positiva y precios válidos.");
      return;
    }
    const i: Item = {
      id: editing?.id ?? Crypto.randomUUID(),
      kind,
      name: name.trim(),
      unit: unit.trim(),
      quantity: qty,
      costCents: Math.round(c * 100),
      saleCents: Math.round(v * 100),
    };
    s.updateDraft({
      ...q,
      status: "Borrador",
      items: editing
        ? q.items.map((x) => (x.id === i.id ? i : x))
        : [...q.items, i],
    });
    setOpen(false);
  }
  async function next() {
    if (!q) return;
    if (!q.items.length) {
      setError("Agrega al menos un insumo o servicio.");
      return;
    }
    await s.save(q);
    router.push("/summary");
  }
  return (
    <Shell tab="Nueva">
      <Header
        title="Ítems del trabajo"
        subtitle="Paso 2 de 3 · Insumos y mano de obra"
        back={() => router.back()}
      />
      <View style={{ flexDirection: "row", gap: 10, marginTop: 27 }}>
        <Pill
          title="Insumos"
          width={90}
          active={kind === "material"}
          onPress={() => setKind("material")}
        />
        <Pill
          title="Mano de obra"
          width={116}
          active={kind === "labor"}
          onPress={() => setKind("labor")}
        />
      </View>
      <View style={{ marginTop: 24, gap: 12 }}>
        {rows.map((i) => (
          <Pressable
            key={i.id}
            accessibilityRole="button"
            accessibilityLabel={`Editar ${i.name}`}
            onPress={() => edit(i)}
          >
            <Card style={{ height: 132, paddingTop: 17 }}>
              <T size={15} weight="semi" numberOfLines={1}>
                {i.name}
              </T>
              <T size={12} color={C.muted} style={{ marginTop: 14 }}>
                {i.quantity} {i.unit} × {money(i.costCents)} costo
              </T>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginTop: 16,
                  paddingRight: 34,
                }}
              >
                <T size={12} color={C.muted}>
                  Costo {money(lineTotal(i.costCents, i.quantity))}
                </T>
                <T size={13} weight="semi" color={C.green}>
                  Venta {money(lineTotal(i.saleCents, i.quantity))}
                </T>
              </View>
              <T
                size={11}
                color={itemFinancials(i).profit < 0 ? C.amber : C.green}
                style={{ marginTop: 8 }}
              >
                Ganancia {money(itemFinancials(i).profit)}
                {itemFinancials(i).percent === null
                  ? " · sin costo"
                  : ` · ${Number(itemFinancials(i).percent!.toFixed(2))}% sobre costo`}
              </T>
            </Card>
          </Pressable>
        ))}
        {!rows.length && (
          <EmptyState
            compact
            kind="items"
            title={
              kind === "material"
                ? "Todavía no hay insumos"
                : "Sin mano de obra"
            }
            description={
              kind === "material"
                ? "Agrega los materiales que necesita este trabajo. Define cantidad, costo y precio de venta."
                : "Agrega los servicios que realizarás y cuánto cobrarás por cada uno."
            }
          />
        )}
      </View>
      <Button
        title={
          kind === "material"
            ? "＋  Agregar insumo"
            : "＋  Agregar mano de obra"
        }
        onPress={() => edit()}
        secondary
        style={{ height: 55, marginTop: 16 }}
      />
      <Card
        style={{
          height: 86,
          backgroundColor: C.ink,
          marginTop: 24,
          paddingTop: 16,
          paddingRight: 12,
        }}
      >
        <Row
          label={
            kind === "material" ? "Costo de insumos" : "Costo de mano de obra"
          }
          value={money(kind === "material" ? total.cost : total.laborCost)}
          color="white"
          valueColor="white"
        />
        <View style={{ marginTop: 15 }}>
          <Row
            label={
              kind === "material"
                ? "Ganancia en insumos"
                : "Ganancia en mano de obra"
            }
            value={money(
              kind === "material"
                ? total.materialProfit
                : total.work - total.laborCost,
            )}
            color="#bdd5ff"
            valueColor="#bdd5ff"
          />
        </View>
      </Card>
      {!!error && !open && <T style={styles.error}>{error}</T>}
      <Button
        title="Revisar cotización  →"
        onPress={() => void next()}
        style={{ marginTop: 18 }}
      />
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{
            flex: 1,
            justifyContent: "flex-end",
            backgroundColor: "#10233f66",
          }}
        >
          <View
            style={{
              backgroundColor: C.bg,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              maxHeight: "90%",
              padding: 24,
              width: "100%",
              maxWidth: 480,
              alignSelf: "center",
            }}
          >
            <ScrollView keyboardShouldPersistTaps="handled">
              <T size={22} weight="bold">
                {editing
                  ? "Editar ítem"
                  : kind === "material"
                    ? "Agregar insumo"
                    : "Agregar mano de obra"}
              </T>
              <View style={{ gap: 14, marginTop: 24 }}>
                <Field
                  label="Nombre del ítem"
                  value={name}
                  onChangeText={setName}
                  maxLength={200}
                />
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <Field
                    label="Cantidad"
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="decimal-pad"
                    style={{ flex: 1 }}
                  />
                  <Field
                    label="Unidad"
                    maxLength={200}
                    value={unit}
                    onChangeText={setUnit}
                    style={{ flex: 1 }}
                  />
                </View>
                <Field
                  label="Costo unitario ($)"
                  placeholder="0.00"
                  value={cost}
                  onChangeText={setCost}
                  keyboardType="decimal-pad"
                />
                <Field
                  label="Precio de venta unitario ($)"
                  placeholder="0.00"
                  value={sale}
                  onChangeText={setSale}
                  keyboardType="decimal-pad"
                />
                <Field
                  label="Ganancia sobre costo (%)"
                  value={percent}
                  onChangeText={setPercent}
                  keyboardType="decimal-pad"
                />
                <LinkText
                  onPress={() => {
                    const n = Number(cost.replace(",", ".")),
                      p = Number(percent.replace(",", "."));
                    if (
                      !cost.trim() ||
                      !Number.isFinite(n) ||
                      n <= 0 ||
                      !Number.isFinite(p) ||
                      !/^\d+(?:[.,]\d{1,2})?$/.test(percent.trim()) ||
                      p < 0 ||
                      p > 10000
                    ) {
                      setError(
                        "Ingresa un costo mayor a cero y un porcentaje entre 0 y 10000.",
                      );
                      return;
                    }
                    setSale(
                      (
                        lineTotal(
                          Math.round(n * 100),
                          (10000 + Math.round(p * 100)) / 10000,
                        ) / 100
                      ).toFixed(2),
                    );
                    setError("");
                  }}
                >
                  Aplicar porcentaje
                </LinkText>
                {!!error && <T style={styles.error}>{error}</T>}
                <Button title="Guardar ítem" onPress={add} />
                {editing && (
                  <LinkText
                    onPress={() => {
                      s.updateDraft({
                        ...q,
                        status: "Borrador",
                        items: q.items.filter((i) => i.id !== editing.id),
                      });
                      setOpen(false);
                    }}
                  >
                    Eliminar ítem
                  </LinkText>
                )}
                <LinkText onPress={() => setOpen(false)}>Cancelar</LinkText>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Shell>
  );
}
