import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { Platform, AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import * as Crypto from "expo-crypto";
import NetInfo from "@react-native-community/netinfo";
import {
  quoteContent,
  normalizeQuote,
  type Quote,
  type User,
} from "../../../shared/domain";
import { mergeSync } from "../../../shared/sync";
import { request, ApiError } from "./api";
type Session = { token: string; user: User };
const secure = {
  get: () =>
    Platform.OS === "web"
      ? Promise.resolve(sessionStorage.getItem("cotify-session"))
      : SecureStore.getItemAsync("cotify-session"),
  set: (s: string) =>
    Platform.OS === "web"
      ? Promise.resolve(sessionStorage.setItem("cotify-session", s))
      : SecureStore.setItemAsync("cotify-session", s),
  clear: () =>
    Platform.OS === "web"
      ? Promise.resolve(sessionStorage.removeItem("cotify-session"))
      : SecureStore.deleteItemAsync("cotify-session"),
};
export function freshDraft(): Quote {
  return {
    id: Crypto.randomUUID(),
    code: "",
    client: "",
    title: "",
    phone: "",
    description: "",
    status: "Borrador",
    items: [],
    updatedAt: new Date().toISOString(),
    revision: 0,
    synced: false,
  };
}
function useStoreValue() {
  const [session, setSession] = useState<Session | null>(null),
    [ready, setReady] = useState(false),
    [quotes, setQuotes] = useState<Quote[]>([]),
    [draft, setDraft] = useState<Quote | null>(null),
    [online, setOnline] = useState(false),
    [syncing, setSyncing] = useState(false),
    [notice, setNotice] = useState(""),
    [lastSync, setLastSync] = useState<string | null>(null);
  const sessionRef = useRef(session),
    quotesRef = useRef(quotes),
    draftRef = useRef(draft),
    busy = useRef(false),
    syncWaiters = useRef<(() => void)[]>([]),
    writeQueue = useRef(Promise.resolve());
  const cacheKey = (id: string) => `cotify-data:${id}`;
  const persist = useCallback((next: Quote[], d: Quote | null) => {
    const owner = sessionRef.current?.user.id;
    if (!owner) return;
    const data = JSON.stringify({ quotes: next, draft: d });
    writeQueue.current = writeQueue.current
      .catch(() => {})
      .then(() => AsyncStorage.setItem(cacheKey(owner), data));
    writeQueue.current.catch(() =>
      setNotice(
        "No se pudieron guardar los cambios en el dispositivo. Libera espacio antes de continuar.",
      ),
    );
  }, []);
  const commit = useCallback(
    (next: Quote[]) => {
      quotesRef.current = next;
      setQuotes(next);
      persist(next, draftRef.current);
    },
    [persist],
  );
  const updateDraft = useCallback(
    (q: Quote | null) => {
      let next = quotesRef.current;
      if (q && q.client.trim() && q.title.trim()) {
        const id = q.id;
        const old = next.find((x) => x.id === id);
        if (
          !old ||
          quoteContent(normalizeQuote(old)) !== quoteContent(normalizeQuote(q))
        ) {
          q = {
            ...q,
            revision: old?.revision ?? q.revision,
            updatedAt: new Date().toISOString(),
            synced: false,
          };
          next = [q, ...next.filter((x) => x.id !== id)];
          quotesRef.current = next;
          setQuotes(next);
        }
      }
      draftRef.current = q;
      setDraft(q);
      persist(next, q);
    },
    [persist],
  );
  const activate = useCallback(async (s: Session) => {
    const cached = await AsyncStorage.getItem(cacheKey(s.user.id));
    let data: { quotes: Quote[]; draft: Quote | null } = {
      quotes: [],
      draft: null,
    };
    if (cached) {
      try {
        data = JSON.parse(cached);
      } catch {
        setNotice("No se pudo leer la caché local.");
      }
    }
    sessionRef.current = s;
    quotesRef.current = data.quotes;
    draftRef.current = data.draft;
    setSession(s);
    setQuotes(data.quotes);
    setDraft(data.draft);
    await secure.set(JSON.stringify(s));
  }, []);
  useEffect(() => {
    let mounted = true;
    secure
      .get()
      .then(async (raw) => {
        if (raw && mounted) await activate(JSON.parse(raw));
      })
      .catch(() => setNotice("No se pudo restaurar la sesión."))
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, [activate]);
  const sync = useCallback(async () => {
    while (busy.current)
      await new Promise<void>((resolve) => syncWaiters.current.push(resolve));
    const s = sessionRef.current;
    if (!s) return;
    busy.current = true;
    setSyncing(true);
    const sent = quotesRef.current.filter((q) => !q.synced).slice(0, 100);
    try {
      const result = await request<{ quotes: Quote[]; conflicts: Quote[] }>(
        "/sync",
        s.token,
        { changes: sent },
      );
      if (sessionRef.current?.user.id !== s.user.id) return;
      const merged = mergeSync(
        quotesRef.current,
        sent,
        result.quotes,
        result.conflicts,
        () => Crypto.randomUUID(),
      );
      commit(merged);
      const d = draftRef.current;
      if (d) {
        const saved = merged.find((q) => q.id === d.id);
        if (result.conflicts.some((c) => c.id === d.id)) {
          const copy = merged.find(
            (q) =>
              q.id !== d.id &&
              !q.synced &&
              quoteContent({ ...q, status: "Borrador" }) ===
                quoteContent({ ...d, status: "Borrador" }),
          );
          if (copy) updateDraft(copy);
        } else if (saved) {
          const same = quoteContent(normalizeQuote(d)) === quoteContent(saved);
          updateDraft(
            same
              ? {
                  ...d,
                  code: saved.code,
                  revision: saved.revision,
                  synced: saved.synced,
                }
              : saved,
          );
        }
      }
      setOnline(true);
      setLastSync(new Date().toISOString());
      if (result.conflicts.length)
        setNotice(
          "Hubo cambios desde otro dispositivo. Conservamos tu versión como un borrador nuevo.",
        );
      return merged;
    } catch (e) {
      if (sessionRef.current?.user.id !== s.user.id) return;
      if (e instanceof ApiError && e.status === 401)
        setNotice(
          "Tu sesión expiró. Cierra sesión y vuelve a entrar para sincronizar. Tus cambios están guardados.",
        );
      else if (e instanceof ApiError && e.status !== 0) {
        setOnline(true);
        setNotice(e.message);
      } else setOnline(false);
    } finally {
      busy.current = false;
      for (const resolve of syncWaiters.current.splice(0)) resolve();
      setSyncing(false);
    }
  }, [commit, updateDraft]);
  useEffect(() => {
    if (!session) return;
    void sync();
    const interval = setInterval(() => void sync(), 15000);
    const unsub = NetInfo.addEventListener((s) => {
      if (s.isConnected === false) setOnline(false);
      else void sync();
    });
    const app = AppState.addEventListener("change", (s) => {
      if (s === "active") void sync();
    });
    return () => {
      clearInterval(interval);
      unsub();
      app.remove();
    };
  }, [session, sync]);
  const authenticate = async (mode: "login" | "register", body: unknown) => {
    const s = await request<Session>(`/auth/${mode}`, undefined, body);
    await activate(s);
    setNotice("");
  };
  const logout = async () => {
    const s = sessionRef.current;
    await writeQueue.current.catch(() => {});
    if (s) await request("/auth/logout", s.token, {}).catch(() => {});
    await secure.clear();
    sessionRef.current = null;
    quotesRef.current = [];
    draftRef.current = null;
    setSession(null);
    setQuotes([]);
    setDraft(null);
    setOnline(false);
    setLastSync(null);
  };
  const startNew = () => {
    const q = freshDraft();
    updateDraft(q);
    return q;
  };
  const save = async (q: Quote) => {
    const updated = {
      ...normalizeQuote(q),
      updatedAt: new Date().toISOString(),
      synced: false,
    };
    commit([updated, ...quotesRef.current.filter((x) => x.id !== q.id)]);
    updateDraft(updated);
    await writeQueue.current;
    return updated;
  };
  const removeQuote = useCallback(
    (id: string) => {
      const q = quotesRef.current.find((x) => x.id === id);
      if (!q) return;
      const rest = quotesRef.current.filter((x) => x.id !== id);
      const clearDraft = () => {
        if (draftRef.current?.id === id) {
          draftRef.current = null;
          setDraft(null);
        }
      };
      if (q.revision === 0) {
        // Borrador que nunca se sincronizó: se descarta solo localmente.
        clearDraft();
        commit(rest);
      } else {
        // Marcar como eliminada y propagar la eliminación al servidor.
        const tombstone: Quote = {
          ...q,
          deleted: true,
          updatedAt: new Date().toISOString(),
          synced: false,
        };
        clearDraft();
        commit([tombstone, ...rest]);
        void sync();
      }
    },
    [commit, sync],
  );
  return {
    session,
    ready,
    quotes,
    draft,
    online,
    syncing,
    notice,
    setNotice,
    lastSync,
    authenticate,
    logout,
    sync,
    startNew,
    updateDraft,
    save,
    removeQuote,
  };
}
const Context = createContext<ReturnType<typeof useStoreValue> | null>(null);
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const value = useStoreValue();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useStore() {
  const s = useContext(Context);
  if (!s) throw Error("StoreProvider missing");
  return s;
}
