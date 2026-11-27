import React from "react";
import { View } from "react-native";
import { Card, T, C, Button } from "./ui";

/** Native, scalable illustration shared by the first-use and no-results views. */
export function EmptyState({
  title,
  description,
  kind = "document",
  action,
  onAction,
  compact = false,
}: {
  title: string;
  description: string;
  kind?: "document" | "search" | "items" | "cloud";
  action?: string;
  onAction?: () => void;
  compact?: boolean;
}) {
  return (
    <Card style={{ alignItems: "center", padding: compact ? 20 : 24, gap: 12 }}>
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{
          width: compact ? 48 : 64,
          height: compact ? 48 : 64,
          borderRadius: compact ? 15 : 20,
          backgroundColor: C.pale,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 2,
        }}
      >
        {kind === "search" ? (
          <>
            <View
              style={{
                width: 24,
                height: 24,
                borderWidth: 2.5,
                borderColor: C.blue,
                borderRadius: 12,
                marginLeft: -5,
                marginTop: -5,
              }}
            />
            <View
              style={{
                position: "absolute",
                width: 15,
                height: 3,
                backgroundColor: C.blue,
                transform: [{ rotate: "45deg" }],
                left: 36,
                top: 40,
                borderRadius: 2,
              }}
            />
          </>
        ) : kind === "cloud" ? (
          <>
            <View
              style={{
                width: 34,
                height: 22,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: C.blue,
              }}
            />
            <T
              size={18}
              weight="semi"
              color={C.blue}
              style={{ position: "absolute", top: 18 }}
            >
              ✓
            </T>
          </>
        ) : kind === "items" ? (
          <>
            <View
              style={{
                width: 30,
                height: 27,
                borderWidth: 2,
                borderColor: C.blue,
                borderRadius: 5,
              }}
            />
            <View
              style={{
                position: "absolute",
                top: 27,
                width: 28,
                height: 2,
                backgroundColor: C.blue,
              }}
            />
            <View
              style={{
                position: "absolute",
                width: 2,
                height: 25,
                top: 19,
                backgroundColor: C.blue,
              }}
            />
          </>
        ) : (
          <View
            style={{
              width: 27,
              height: 34,
              borderWidth: 2,
              borderColor: C.blue,
              borderRadius: 5,
              padding: 5,
              gap: 4,
              justifyContent: "center",
            }}
          >
            {[14, 14, 9].map((width, i) => (
              <View
                key={i}
                style={{
                  width,
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: C.blue,
                }}
              />
            ))}
          </View>
        )}
      </View>
      <T size={16} weight="semi" style={{ textAlign: "center" }}>
        {title}
      </T>
      <T
        size={12}
        color={C.muted}
        style={{ textAlign: "center", lineHeight: 19 }}
      >
        {description}
      </T>
      {action && onAction && (
        <Button
          title={action}
          onPress={onAction}
          style={{ alignSelf: "stretch", marginTop: 6 }}
        />
      )}
    </Card>
  );
}
