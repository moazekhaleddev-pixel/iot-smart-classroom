import { Moon, Sun } from "lucide-react";

/**
 * Props:
 *  lightValue    string | number  "0".."4095"
 *  darkThreshold number           ADC cutoff used by the gateway
 *  darkWhenHigh  boolean          true when a larger ADC value means darker
 */
export default function LightCard({ lightValue = null, darkThreshold = 2000, darkWhenHigh = true }) {
  const raw = Number(lightValue);
  const valid = lightValue != null && Number.isInteger(raw) && raw >= 0 && raw <= 4095;
  const isDark = valid && (darkWhenHigh ? raw > darkThreshold : raw < darkThreshold);
  const Icon = isDark ? Moon : Sun;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-sm text-zinc-300">
          <span className={`grid h-9 w-9 place-items-center rounded-lg ${isDark ? "bg-teal-400/10 text-teal-300" : "bg-amber-400/15 text-amber-300"}`}>
            <Icon size={17} />
          </span>
          Light Level
        </div>
        {valid && (
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold ${
              isDark ? "border-teal-400/50 bg-teal-400/10 text-teal-300" : "border-amber-400/50 bg-amber-400/10 text-amber-300"
            }`}
          >
            {isDark ? "DARK" : "BRIGHT"}
          </span>
        )}
      </div>
      <p className="mt-5 font-mono text-4xl font-bold tracking-tight text-white">{valid ? raw : "--"}</p>
      <p className="mt-1 text-sm text-zinc-500">
        Raw LDR reading · {valid ? (isDark ? "dark conditions" : "bright conditions") : "no data"}
      </p>
    </div>
  );
}
