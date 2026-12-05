import { sendVerification } from "../src/modules/mail/verification.service.js";
import { Temporal } from "@js-temporal/polyfill";

globalThis.Temporal = Temporal;

const userId = process.argv[2];

console.log(await sendVerification(userId));   // { ok: true }
console.log(await sendVerification(userId));   // { ok: false, reason: "COOLDOWN", secondsLeft: ... }
process.exit(0);