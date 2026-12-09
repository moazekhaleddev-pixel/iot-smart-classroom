import { useEffect, useState } from "react";
import { Fan, Lightbulb } from "lucide-react";

const TYPES = {
  lights: { label: "Lights", Icon: Lightbulb, prefix: "LIGHTS" },
  fan: { label: "Fan", Icon: Fan, prefix: "FAN" },
};

/**
 * Props:
 *  type       "lights" | "fan"
 *  state      "ON" | "OFF"
 *  mode       "AUTO" | "MANUAL"   toggle is disabled when "AUTO"
 *  onCommand  (cmd) => void       emits "LIGHTS_ON" | "LIGHTS_OFF" | "FAN_ON" | "FAN_OFF"
 */

export default function ActuatorCard({ type = "lights", state = null, mode = "AUTO", isConnected = false, onCommand }) {
  const { label, Icon, prefix } = TYPES[type] ?? TYPES.lights;
  const knownState = state === "ON" || state === "OFF";
  const isOn = state === "ON";
  const locked = mode !== "MANUAL";
  const isLights = type === "lights";

  // UI-only feedback: dim the switch briefly until the gateway confirms the new state.
  const [pending, setPending] = useState(false);
  const [commandTimedOut, setCommandTimedOut] = useState(false);
  useEffect(() => {
    setPending(false);
    setCommandTimedOut(false);
  }, [state]);
  useEffect(() => {
    if (!pending) return;
    const t = setTimeout(() => {
      setPending(false);
      setCommandTimedOut(true);
    }, 5000);
    return () => clearTimeout(t);
  }, [pending]);

  const handleToggle = () => {
    if (locked || !isConnected || pending) return;
    const accepted = onCommand?.(`${prefix}_${isOn ? "OFF" : "ON"}`);
    if (accepted) {
      setCommandTimedOut(false);
      setPending(true);
    }
  };

  const accent = isLights ? "amber" : "teal";
  const cardStyle = isOn
    ? isLights
      ? "border-amber-400/60 shadow-[0_0_45px_rgba(251,191,36,0.28)]"
      : "border-teal-400/50"
    : "border-white/10";

  return (
    <div className={`rounded-2xl border bg-white/[0.03] p-5 transition-all duration-300 ${cardStyle}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <span
            className={`grid h-14 w-14 place-items-center rounded-2xl transition-colors ${
              isOn ? (isLights ? "bg-amber-400 text-zinc-950" : "bg-teal-400/15 text-teal-300") : "bg-white/[0.06] text-zinc-500"
            }`}
          >
            <Icon size={26} className={!isLights && isOn ? "animate-spin [animation-duration:1.2s]" : ""} />
          </span>
          <div>
            <p className="text-sm text-zinc-300">{label}</p>
            <p className={`font-mono text-2xl font-bold ${isOn ? (isLights ? "text-amber-300" : "text-teal-300") : "text-zinc-500"}`}>
              {knownState ? state : "UNKNOWN"}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label={`Turn ${label} ${isOn ? "off" : "on"}`}
          disabled={locked || !isConnected || pending}
          onClick={handleToggle}
          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-300 ${
            isOn ? (accent === "amber" ? "bg-amber-600/80" : "bg-teal-600/80") : "bg-zinc-700"
          } ${locked || !isConnected || pending ? "cursor-not-allowed opacity-50" : "cursor-pointer"} ${pending ? "animate-pulse" : ""}`}
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-zinc-950 transition-all ${isOn ? "left-[22px]" : "left-0.5"}`} />
        </button>
      </div>
      <p className="mt-5 text-xs text-zinc-500">
        {locked
          ? mode === "AUTO"
            ? "Controlled by gateway · switch to MANUAL to override"
            : "Choose MANUAL to enable dashboard controls"
          : !isConnected
            ? "Waiting for MQTT connection"
            : pending
              ? "Command sent · waiting for actuator confirmation"
              : commandTimedOut
                ? "No confirmation received · check the Gateway and actuator node"
              : knownState
                ? "Manual override active · tap the switch to send a command"
                : "State unknown · tap to request ON"}
      </p>
    </div>
  );
}
