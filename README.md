# React + Vite

## MQTT integration

The dashboard connects to the public HiveMQ broker at `broker.hivemq.com` over MQTT WebSockets. It uses `ws://broker.hivemq.com:8000/mqtt` on HTTP and switches to `wss://broker.hivemq.com:8884/mqtt` on HTTPS. Wokwi ESP32 clients use MQTT/TCP port `1883`.

The topic prefix is `cs252023classroom/classroom`. To override the team prefix for a local run, set `VITE_CLASSROOM_TEAM` in a `.env.local` file. The dashboard subscribes to:

- `sensors/presence` (`1` or `0`)
- `sensors/light` (integer from `0` to `4095`)
- `sensors/temp` (numeric text or `UNKNOWN`)
- `cmd/lights` and `cmd/fan` (`ON` or `OFF`)
- `status/decision` (human-readable decision text)

Mode changes publish `AUTO` or `MANUAL` to `control/mode`. Manual commands publish `LIGHTS_ON`, `LIGHTS_OFF`, `FAN_ON`, or `FAN_OFF` to `control/manual`. Actuator cards change only after an `ON`/`OFF` update arrives on the matching `cmd` topic. Commands are non-retained. Sensor readings are marked unavailable after 5 seconds without an update; adjust `SENSOR_STALE_AFTER_MS` in `src/hooks/useClassroomMqtt.js` if the hardware publishes less frequently.

The contract has no mode acknowledgement or gateway heartbeat topic. The dashboard starts with no mode selected; after publishing a selection it shows the last mode requested by this page, which is not confirmation from the gateway. The MQTT connection indicator reports the browser-to-broker connection. A connected indicator does not guarantee that the Wokwi sensors or gateway are online.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is enabled on this template. See [this documentation](https://react.dev/learn/react-compiler) for more information.

Note: This will impact Vite dev & build performances.
You can also try [the experimental native React Compiler support in plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md#rust-react-compiler) by using `compiler: true` in the plugin options instead of using the Babel plugin.

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
