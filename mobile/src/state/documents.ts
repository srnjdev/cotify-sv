import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import { API_URL } from "./api";
import type { Quote } from "../../../shared/domain";
export async function downloadPdf(
  q: Quote,
  token: string,
  owner: string,
  share = false,
) {
  const response = await fetch(
    `${API_URL}/quotes/${encodeURIComponent(q.id)}/pdf`,
    {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(20000),
    },
  );
  if (!response.ok) {
    const b = await response.json();
    throw Error(b.error ?? "No se pudo generar el PDF.");
  }
  if (Platform.OS === "web") {
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${q.code}.pdf`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  const dir = `${FileSystem.documentDirectory}pdfs-${owner}/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  const uri = `${dir}${q.code}.pdf`;
  await FileSystem.writeAsStringAsync(uri, btoa(binary), {
    encoding: FileSystem.EncodingType.Base64,
  });
  if (share && (await Sharing.isAvailableAsync()))
    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      dialogTitle: "Compartir cotización",
    });
  return uri;
}
export async function localDocuments(owner: string) {
  if (Platform.OS === "web") return [];
  const dir = `${FileSystem.documentDirectory}pdfs-${owner}/`;
  try {
    return (await FileSystem.readDirectoryAsync(dir)).map((name) => ({
      name,
      uri: dir + name,
    }));
  } catch {
    return [];
  }
}
export async function shareLocal(uri: string) {
  if (await Sharing.isAvailableAsync())
    await Sharing.shareAsync(uri, { mimeType: "application/pdf" });
}
