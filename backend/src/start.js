import { Temporal } from "@js-temporal/polyfill";
globalThis.Temporal = Temporal;
await import("./server.js");

