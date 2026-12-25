import App from "./App.svelte";
import { telemetryTarget } from "./lib/env.js";
import { start } from "./lib/telemetry.js";

start(telemetryTarget);

let app = new App({
  target: document.body,
});

export default app;
