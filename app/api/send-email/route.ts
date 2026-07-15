import { readFileSync } from "node:fs";

import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { z } from "zod";

import {
  parseJson,
  routeError,
  WebsiteRequestError,
} from "../../lib/auth/route-utils";

export const runtime = "nodejs";

const contactInput = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(254),
  projectType: z.string().trim().min(1).max(80),
  audience: z.string().trim().max(500).default(""),
  brief: z.string().trim().min(12).max(4000),
  website: z.string().trim().max(0).default(""),
});

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);

const singleLine = (value: string) => value.replace(/[\r\n]+/g, " ").trim();

const readSecretFile = (file: string | undefined) => {
  if (!file?.trim()) return undefined;

  try {
    return readFileSync(file.trim(), "utf8").trim() || undefined;
  } catch {
    return undefined;
  }
};

const smtpConfig = () => {
  const host = process.env.SMTP_HOST?.trim() || "smtp.resend.com";
  const port = Number.parseInt(process.env.SMTP_PORT?.trim() || "587", 10);
  const username = process.env.SMTP_USERNAME?.trim() || process.env.EMAIL_USER?.trim() || "resend";
  const password = process.env.SMTP_PASSWORD?.trim()
    || readSecretFile(process.env.SMTP_PASSWORD_FILE)
    || process.env.EMAIL_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || "bonjour@kreeper.cc";
  const fromName = process.env.SMTP_FROM_NAME?.trim() || "Kreeper & Co";
  const requireTls = process.env.SMTP_USE_TLS?.trim().toLowerCase() !== "false";

  if (!host || !username || !password || !from || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new WebsiteRequestError(503, "邮件发送服务尚未配置，请使用更多沟通方式。");
  }

  const secure = port === 465 || port === 2465;
  return { host, port, username, password, from, fromName, requireTls, secure };
};

export async function POST(request: Request) {
  try {
    const input = await parseJson(request, contactInput);
    const config = smtpConfig();
    const recipient = process.env.CONTACT_EMAIL_TO?.trim() || "bonjour@creeperxmail.dpdns.org";
    const audience = input.audience || "未填写";
    const subject = `[网站合作沟通] ${singleLine(input.projectType)} · ${singleLine(input.name)}`;
    const rows = [
      ["称呼", input.name],
      ["邮箱", input.email],
      ["项目类型", input.projectType],
      ["目标受众", audience],
      ["您的需求", input.brief],
    ];
    const html = `
      <h2>Kreeper &amp; Co 网站合作沟通</h2>
      ${rows.map(([label, value]) => `<p><strong>${escapeHtml(label)}：</strong>${escapeHtml(value)}</p>`).join("\n")}
    `;
    const text = rows.map(([label, value]) => `${label}：${value}`).join("\n\n");
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      requireTLS: config.requireTls && !config.secure,
      auth: {
        user: config.username,
        pass: config.password,
      },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      tls: { minVersion: "TLSv1.2" },
    });

    try {
      await transporter.sendMail({
        from: { name: config.fromName, address: config.from },
        to: recipient,
        replyTo: input.email,
        subject,
        text,
        html,
      });
    } catch (error) {
      console.error("Contact email delivery failed", error);
      throw new WebsiteRequestError(502, "邮件发送暂时失败，请稍后重试。");
    }

    return NextResponse.json({ message: "邮件已发送，我们会尽快回复。" });
  } catch (error) {
    return routeError(error);
  }
}
