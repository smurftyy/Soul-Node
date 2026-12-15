"use client";

import { useEffect, useRef, useState } from "react";

type Installed = { id: string; name: string; icon: string };
type State =
  | { kind: "idle" }
  | { kind: "choosing"; wallets: Installed[] }
  | { kind: "connecting"; name: string }
  | { kind: "connected"; name: string; address: string }
  | { kind: "error"; message: string };

const short = (a: string) => `${a.slice(0, 9)}…${a.slice(-4)}`;

/**
 * Connects a CIP-30 browser wallet. Mesh is loaded only when the user asks,
 * so pages stay light for people who are only reading.
 */
export function WalletConnect() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.kind !== "choosing") return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menu.current?.contains(e.target as Node)) {
        setState({ kind: "idle" });
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [state.kind]);

  async function open() {
    const { BrowserWallet } = await import("@meshsdk/core");
    setState({ kind: "choosing", wallets: BrowserWallet.getInstalledWallets() });
  }

  async function connect(w: Installed) {
    setState({ kind: "connecting", name: w.name });
    try {
      const { BrowserWallet } = await import("@meshsdk/core");
      const wallet = await BrowserWallet.enable(w.id);
      setState({ kind: "connected", name: w.name, address: await wallet.getChangeAddress() });
    } catch {
      setState({ kind: "error", message: `${w.name} did not connect. Open the wallet and try again.` });
    }
  }

  if (state.kind === "connected") {
    return (
      <button type="button" className="chip" title={`${state.name}: ${state.address}`} onClick={() => setState({ kind: "idle" })}>
        <span className="dot-ok" aria-hidden="true" />
        <span className="mono">{short(state.address)}</span>
      </button>
    );
  }

  return (
    <div className="wallet" ref={menu}>
      <button type="button" className="btn btn-sm" onClick={open} disabled={state.kind === "connecting"} aria-expanded={state.kind === "choosing"}>
        {state.kind === "connecting" ? `Connecting…` : "Connect wallet"}
      </button>
      {state.kind === "choosing" && (
        <div className="menu" role="menu">
          {state.wallets.length === 0 ? (
            <p className="menu-empty">No Cardano wallet found in this browser. Install one such as Eternl or Lace, then reload.</p>
          ) : (
            state.wallets.map((w) => (
              <button key={w.id} type="button" role="menuitem" className="menu-item" onClick={() => connect(w)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={w.icon} alt="" width={20} height={20} />
                {w.name}
              </button>
            ))
          )}
        </div>
      )}
      {state.kind === "error" && (
        <p className="menu menu-empty" role="alert">
          {state.message}
        </p>
      )}
    </div>
  );
}
