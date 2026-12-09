import { Terminal } from "lucide-react";

// Accepts a "HH:MM:SS" string, an ISO string, an epoch number, or a Date.
function formatTime(ts) {
  if (ts == null) return "--:--:--";
  if (typeof ts === "string" && /^\d{1,2}:\d{2}(:\d{2})?$/.test(ts)) return ts;
  const d = new Date(ts);
  return Number.isNaN(d.getTime()) ? String(ts) : d.toLocaleTimeString("en-GB");
}

// "Lights ON: Dark" -> { action: "Lights ON", reason: "Dark" }
function parseMessage(item) {
  const msg = String(item.message ?? "");
  const i = msg.indexOf(":");
  const action = i === -1 ? msg : msg.slice(0, i).trim();
  const reason = item.reason ?? (i === -1 ? "" : msg.slice(i + 1).trim());
  return { action, reason };
}

/**
 * Props:
 *  logs  Array<{ id: string|number, timestamp: string|number|Date, message: string, reason?: string }>
 *        message is the raw gateway payload, e.g. "Lights ON: Dark". Newest first.
 */
export default function DecisionLog({ logs = [] }) {
  return (
    <section className="flex max-h-[34rem] flex-col modern-scrollbar  rounded-2xl border border-white/10 bg-white/[0.03]">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <h2 className="flex items-center gap-3 text-sm font-medium text-zinc-200">
          <Terminal size={16} className="text-zinc-500" />
          Gateway Decision Log
        </h2>
        <span className="font-mono text-xs text-zinc-500">{logs.length} entries</span>
      </div>
      <ul className="flex-1 space-y-4 overflow-y-auto px-5 py-4 font-mono text-xs">
        {logs.length === 0 && <li className="text-zinc-600">Waiting for gateway decisions…</li>}
        {logs.map((item) => {
          const { action, reason } = parseMessage(item);
          return (
            <li key={item.id}>
              <p>
                <span className="text-zinc-500">{formatTime(item.timestamp)}</span>{" "}
                <span className="font-bold text-teal-300">{action}</span>
              </p>
              {reason && <p className="mt-0.5 pl-1 text-zinc-500">└ {reason}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
