import { Users, UserX } from "lucide-react";

/**
 * Props:
 *  presence  "1" | "0" | null   null means no current valid sensor reading
 */
export default function OccupancyCard({ presence = null }) {
  const unknown = presence !== "0" && presence !== "1";
  const occupied = String(presence) === "1";
  const Icon = unknown ? UserX : occupied ? Users : UserX;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center gap-3 text-sm text-zinc-300">
        <span className={`grid h-9 w-9 place-items-center rounded-lg ${occupied ? "bg-emerald-500/15 text-emerald-400" : "bg-white/[0.06] text-zinc-500"}`}>
          <Icon size={17} />
        </span>
        Occupancy
      </div>
      <p className={`mt-5 flex items-center gap-2 text-4xl font-bold tracking-tight ${occupied ? "text-white" : "text-zinc-500"}`}>
        <span className={`h-2.5 w-2.5 rounded-full ${occupied ? "bg-emerald-400" : "bg-zinc-600"}`} />
        {unknown ? "Unknown" : occupied ? "Occupied" : "Empty"}
      </p>
      <p className="mt-1 text-sm text-zinc-500">
        PIR motion sensor · {unknown ? "waiting for a valid reading" : `signal ${presence}`}
      </p>
    </div>
  );
}
