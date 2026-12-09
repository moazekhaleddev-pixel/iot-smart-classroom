import { School, Radio, WifiOff, TriangleAlert } from "lucide-react";

/**
 * Props:
 *  isConnected  boolean            MQTT connection status
 *  connectionStatus string          connecting | connected | disconnected
 *  connectionError string         last MQTT error, if any
 *  mode         "AUTO" | "MANUAL" | null   last mode requested by dashboard
 *  modePending  string                     mode publish is pending
 *  onModeChange (mode) => void     emits "AUTO" or "MANUAL"
 */
export default function Header({
  isConnected = false,
  connectionStatus = "disconnected",
  connectionError = "",
  mode = "AUTO",
  modePending = false,
  onModeChange,
}) {
  const statusLabel = connectionStatus === "connected"
    ? "Connected"
    : connectionStatus === "connecting"
      ? "Connecting"
      : "Disconnected";
  const statusStyle = connectionStatus === "connected"
    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-400"
    : connectionStatus === "connecting"
      ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
      : "border-red-500/40 bg-red-500/10 text-red-400";

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6 ">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-teal-300">
          <School size={20} />
        </div>
        <div>
          <h1 className="text-lg font-semibold leading-tight text-white">Smart Classroom IoT</h1>
          <p className="text-sm text-zinc-500">Room telemetry and control</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${statusStyle}`}
        >
          <span className={`h-2 w-2 rounded-full ${connectionStatus === "connected" ? "bg-emerald-400" : connectionStatus === "connecting" ? "animate-pulse bg-amber-300" : "bg-red-400"}`} />
          {isConnected ? <Radio size={13} /> : <WifiOff size={13} />}
          {statusLabel}
        </span>

        <div role="group" aria-label="Control mode" className="flex flex-col md:flex-row rounded-full border border-white/10 bg-white/[0.03] p-1">
          {["AUTO", "MANUAL"].map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              disabled={!isConnected || modePending}
              onClick={() => onModeChange?.(m)}
              className={`rounded-full px-5 py-1.5 font-mono text-xs font-bold tracking-wider transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 ${
                mode === m ? "bg-teal-400 text-zinc-950" : "text-zinc-400 hover:text-white"
              } ${!isConnected || modePending ? "cursor-not-allowed opacity-50" : ""}`}
            >
              {modePending === m ? "SENDING…" : m}
            </button>
          ))}
        </div>
        <span className="min-w-24 text-right text-[10px] text-zinc-500">
          Dashboard mode: {mode ?? "not set"}
        </span>
      </div>
      {connectionError && (
        <p role="status" className="flex w-full items-center justify-end gap-1.5 text-xs text-amber-300">
          <TriangleAlert size={13} /> {connectionError}
        </p>
      )}
    </header>
  );
}
