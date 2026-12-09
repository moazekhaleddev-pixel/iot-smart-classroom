import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import mqtt from "mqtt";

const TEAM_NAME = import.meta.env.VITE_CLASSROOM_TEAM?.trim() || "cs252023classroom";
const ROOT_TOPIC = `${TEAM_NAME}/classroom`;
const SENSOR_STALE_AFTER_MS = 5000;
const MAX_LOG_ENTRIES = 50;

export const CLASSROOM_TOPICS = {
  presence: `${ROOT_TOPIC}/sensors/presence`,
  light: `${ROOT_TOPIC}/sensors/light`,
  temp: `${ROOT_TOPIC}/sensors/temp`,
  lights: `${ROOT_TOPIC}/cmd/lights`,
  fan: `${ROOT_TOPIC}/cmd/fan`,
  decision: `${ROOT_TOPIC}/status/decision`,
  mode: `${ROOT_TOPIC}/control/mode`,
  manual: `${ROOT_TOPIC}/control/manual`,
};

const SUBSCRIBE_TOPICS = [
  CLASSROOM_TOPICS.presence,
  CLASSROOM_TOPICS.light,
  CLASSROOM_TOPICS.temp,
  CLASSROOM_TOPICS.lights,
  CLASSROOM_TOPICS.fan,
  CLASSROOM_TOPICS.decision,
];

function createClientId() {
  const suffix = globalThis.crypto?.randomUUID?.().slice(0, 8) ?? Math.random().toString(16).slice(2, 10);
  return `sc-${suffix}`;
}

function brokerUrl() {
  const securePage = typeof window !== "undefined" && window.location.protocol === "https:";
  return securePage
    ? "wss://broker.hivemq.com:8884/mqtt"
    : "ws://broker.hivemq.com:8000/mqtt";
}

function isPresence(value) {
  return value === "0" || value === "1" ? value : null;
}

function isLightReading(value) {
  if (!/^\d+$/.test(value)) return null;
  const number = Number(value);
  return number >= 0 && number <= 4095 ? String(number) : null;
}

function isTemperature(value) {
  if (value.toUpperCase() === "UNKNOWN") return "UNKNOWN";
  if (value.trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? String(number) : null;
}

function isActuatorState(value) {
  const normalized = value.toUpperCase();
  return normalized === "ON" || normalized === "OFF" ? normalized : null;
}

export default function useClassroomMqtt() {
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const [connectionError, setConnectionError] = useState("");
  // The agreed topics have no gateway-to-dashboard mode status topic, so the
  // actual mode cannot be known until this dashboard publishes a selection.
  const [mode, setModeState] = useState(null);
  const [modePending, setModePending] = useState("");
  const [presence, setPresence] = useState(null);
  const [lightValue, setLightValue] = useState(null);
  const [temp, setTemp] = useState("UNKNOWN");
  const [lightsState, setLightsState] = useState(null);
  const [fanState, setFanState] = useState(null);
  const [lastSeen, setLastSeen] = useState({ presence: 0, light: 0, temp: 0 });
  const [logs, setLogs] = useState([]);
  const [now, setNow] = useState(Date.now());
  const mqttClientRef = useRef(null);

  const sensorFresh = useMemo(() => ({
    presence: Boolean(lastSeen.presence && now - lastSeen.presence <= SENSOR_STALE_AFTER_MS),
    light: Boolean(lastSeen.light && now - lastSeen.light <= SENSOR_STALE_AFTER_MS),
    temp: Boolean(lastSeen.temp && now - lastSeen.temp <= SENSOR_STALE_AFTER_MS),
  }), [lastSeen, now]);
  const isConnected = connectionStatus === "connected";
  const liveSensorCount = Object.values(sensorFresh).filter(Boolean).length;

  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    const client = mqtt.connect(brokerUrl(), {
      clientId: createClientId(),
      clean: true,
      connectTimeout: 10_000,
      reconnectPeriod: 3000,
      keepalive: 30,
    });
    mqttClientRef.current = client;

    client.on("connect", () => {
      setConnectionStatus("connected");
      setConnectionError("");
      SUBSCRIBE_TOPICS.forEach((topic) => {
        client.subscribe(topic, { qos: 0 }, (error) => {
          if (error) setConnectionError(`Could not subscribe to ${topic}`);
        });
      });
    });

    client.on("reconnect", () => setConnectionStatus("connecting"));
    client.on("offline", () => setConnectionStatus("disconnected"));
    client.on("close", () => setConnectionStatus("disconnected"));
    client.on("error", (error) => {
      setConnectionStatus("disconnected");
      setConnectionError(error?.message || "MQTT connection error");
    });

    client.on("message", (topic, payload) => {
      const value = new TextDecoder().decode(payload).trim();
      const receivedAt = Date.now();

      if (topic === CLASSROOM_TOPICS.presence) {
        setPresence(isPresence(value));
        setLastSeen((current) => ({ ...current, presence: receivedAt }));
      } else if (topic === CLASSROOM_TOPICS.light) {
        setLightValue(isLightReading(value));
        setLastSeen((current) => ({ ...current, light: receivedAt }));
      } else if (topic === CLASSROOM_TOPICS.temp) {
        setTemp(isTemperature(value) ?? "UNKNOWN");
        setLastSeen((current) => ({ ...current, temp: receivedAt }));
      } else if (topic === CLASSROOM_TOPICS.lights) {
        setLightsState(isActuatorState(value));
      } else if (topic === CLASSROOM_TOPICS.fan) {
        setFanState(isActuatorState(value));
      } else if (topic === CLASSROOM_TOPICS.decision && value) {
        setLogs((current) => [
          { id: `${receivedAt}-${Math.random()}`, timestamp: receivedAt, message: value },
          ...current,
        ].slice(0, MAX_LOG_ENTRIES));
      }
    });

    return () => {
      window.clearInterval(tick);
      mqttClientRef.current = null;
      client.end(true);
    };
  }, []);

  const publish = useCallback((topic, payload, onSuccess, onFailure) => {
    if (!isConnected) {
      onFailure?.("MQTT broker is disconnected");
      return false;
    }

    // Commands are deliberately non-retained so a newly connected device never
    // receives an old actuator instruction.
    const client = mqttClientRef.current;
    if (!client?.connected) {
      onFailure?.("MQTT broker is disconnected");
      return false;
    }
    client.publish(topic, payload, { qos: 0, retain: false }, (error) => {
      if (error) onFailure?.(error.message || "MQTT publish failed");
      else onSuccess?.();
    });
    return true;
  }, [isConnected]);

  const setMode = useCallback((nextMode) => {
    if (nextMode !== "AUTO" && nextMode !== "MANUAL") return false;
    if (modePending) return false;

    setModePending(nextMode);
    const sent = publish(CLASSROOM_TOPICS.mode, nextMode,
      () => setModeState(nextMode),
      (error) => setConnectionError(error));
    if (!sent) setModePending("");
    else window.setTimeout(() => setModePending(""), 1500);
    return sent;
  }, [modePending, publish]);

  const sendCommand = useCallback((command) => {
    const commands = new Set(["LIGHTS_ON", "LIGHTS_OFF", "FAN_ON", "FAN_OFF"]);
    if (mode !== "MANUAL" || !commands.has(command)) return false;
    const actuator = command.startsWith("LIGHTS") ? "lights" : "fan";
    return publish(CLASSROOM_TOPICS.manual, command,
      () => setConnectionError(""),
      (error) => setConnectionError(`${actuator === "lights" ? "Light" : "Fan"} command failed: ${error}`));
  }, [mode, publish]);

  return {
    isConnected,
    connectionError,
    connectionStatus,
    connectionMessage: connectionStatus === "connecting"
      ? "Connecting to MQTT broker…"
      : !isConnected
        ? "Disconnected from MQTT broker"
        : liveSensorCount > 0
          ? `Sensor data live · ${liveSensorCount}/3 feeds`
          : "Connected · waiting for sensor data",
    mode,
    modePending,
    presence: sensorFresh.presence ? presence : null,
    lightValue: sensorFresh.light ? lightValue : null,
    temp: sensorFresh.temp ? temp : "UNKNOWN",
    lightsState,
    fanState,
    sensorFresh,
    logs,
    setMode,
    sendCommand,
  };
}
