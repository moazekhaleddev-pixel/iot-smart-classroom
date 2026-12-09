import { Thermometer, TriangleAlert } from "lucide-react";

/**
 * Props:
 *  temp  string  decimal string like "31.5", or "UNKNOWN"
 */
export default function TemperatureCard({ temp = "UNKNOWN" }) {
  const value = Number(temp);
  const invalid = temp === "UNKNOWN" || temp === "" || temp == null || !Number.isFinite(value);

  return (
    <div
      className={`rounded-2xl border p-5 transition-colors ${
        invalid ? "border-red-500/60 bg-red-500/10 shadow-[0_0_30px_rgba(239,68,68,0.15)]" : "border-white/10 bg-white/[0.03]"
      }`}
    >
      <div className="flex items-center gap-3 text-sm text-zinc-300">
        <span className={`grid h-9 w-9 place-items-center rounded-lg ${invalid ? "bg-red-500/20 text-red-400" : "bg-white/[0.06] text-zinc-300"}`}>
          {invalid ? <TriangleAlert size={17} /> : <Thermometer size={17} />}
        </span>
        Temperature
      </div>
      {invalid ? (
        <>
          <p className="mt-5 font-mono text-4xl font-bold tracking-tight text-red-400">UNKNOWN</p>
          <p className="mt-1 text-sm text-red-300/80">Sensor reading unavailable</p>
        </>
      ) : (
        <>
          <p className="mt-5 font-mono text-4xl font-bold tracking-tight text-white">
            {value.toFixed(1)}
            <span className="ml-1 text-lg font-normal text-zinc-500">°C</span>
          </p>
          <p className="mt-1 text-sm text-zinc-500">Ambient room temperature</p>
        </>
      )}
    </div>
  );
}
