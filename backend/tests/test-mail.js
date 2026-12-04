import { sendEmail } from "../src/modules/mail/mailer.js";

const to = "hajar.essaoudi20@gmail.com";
if (!to) {
  console.error("Usage: node scripts/send-test-mail.js you@example.com");
  process.exit(1);
}

const result = await sendEmail(
  to,
  "Mailer test",
  "If you can read this, the mailer works.",
  "<p>If you can read this, the <b>mailer</b> works.</p>"
);

console.log(result.ok ? `sent (id: ${result.messageId})` : result.error);
process.exit(result.ok ? 0 : 1);