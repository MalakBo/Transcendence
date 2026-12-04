import nodemailer from "nodemailer";
import { config } from "../../config.js";

export const transporter = nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
    },
    //for timeout problem
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
});

function describeError(err) {
  switch (err?.code) {
    case "EAUTH":
      return "SMTP authentication failed";
    case "ETIMEDOUT":
    case "ECONNECTION":
    case "ESOCKET":
    case "ECONNREFUSED":
    case "EDNS":
      return "Could not reach the SMTP server";
    case "EENVELOPE":
      return "Recipient or sender address was rejected";
    case "EMESSAGE":
      return "Message was rejected by the SMTP server";
    default:
      return "Email could not be sent";
  }
}

export async function sendEmail(to, subject, text, html)
{
    if (!to || !subject || (!text && !html))
    {
        return {
            ok: false,
            error: {
                code: "INVALID_INPUT",
                message: "to, subject and a body are required"
            }
        };
    }
    try
    {
        const info = await transporter.sendMail({
            from: config.smtp.from,
            to,
            subject,
            text,
            html,
        });
        return {
            ok: true,
            message: info.messageId
        };
    } catch(err) {
        const code = err?.code ?? "UNKNOWN";
        console.error("[mailer] send failed", {
            code,
            command: err?.command,
            responseCode: err?.responseCode,
            to: to,
        });
        return {
            ok: false,
            error: {
                code,
                message: describeError(err)
            }
        };
    }
}