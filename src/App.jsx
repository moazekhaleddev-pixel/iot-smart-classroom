import Header from "./components/Header";
import TemperatureCard from "./components/TemperatureCard";
import LightCard from "./components/LightCard";
import OccupancyCard from "./components/OccupancyCard";
import ActuatorCard from "./components/ActuatorCard";
import DecisionLog from "./components/DecisionLog";
import useClassroomMqtt from "./hooks/useClassroomMqtt";

export default function App() {
  const {
    isConnected,
    connectionStatus,
    connectionError,
    connectionMessage,
    mode,
    modePending,
    presence,
    lightValue,
    temp,
    lightsState,
    fanState,
    logs,
    setMode,
    sendCommand,
  } = useClassroomMqtt();

  return (
    <div className="min-h-screen bg-[#0a0a0b] px-6 py-10 font-sans text-zinc-200 sm:px-12">
      <div className="mx-auto max-w-6xl space-y-8">
        <Header
          isConnected={isConnected}
          connectionStatus={connectionStatus}
          connectionError={connectionError}
          mode={mode}
          modePending={modePending}
          onModeChange={setMode}
        />

        <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
          <main className="space-y-8">
            <section>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500">Sensor telemetry</h2>
                <p className="text-xs text-zinc-500">{connectionMessage}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <TemperatureCard temp={temp} />
                <LightCard lightValue={lightValue} />
                <OccupancyCard presence={presence} />
              </div>
            </section>

            <section>
              <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-500">Actuator controls</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <ActuatorCard type="lights" state={lightsState} mode={mode} isConnected={isConnected} onCommand={sendCommand} />
                <ActuatorCard type="fan" state={fanState} mode={mode} isConnected={isConnected} onCommand={sendCommand} />
              </div>
            </section>
          </main>

          <aside>
            <DecisionLog logs={logs} />
          </aside>
        </div>
      </div>
    </div>
  );
}
