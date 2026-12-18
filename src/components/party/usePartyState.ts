"use client";

import { useCallback, useEffect, useState } from "react";
import type { PartyState } from "@/lib/partyQueries";

const POLL_MS = 1500;

/** 주루마블 상태를 1.5초마다 다시 읽는다. reload는 내 동작 직후 바로 읽을 때 */
export function usePartyState(initial: PartyState) {
  const [state, setState] = useState(initial);
  const reload = useCallback(async () => {
    const res = await fetch("/api/party/state", { cache: "no-store" });
    if (res.ok) setState((await res.json()) as PartyState);
  }, []);
  useEffect(() => {
    const id = setInterval(() => void reload(), POLL_MS);
    return () => clearInterval(id);
  }, [reload]);
  return [state, reload] as const;
}
