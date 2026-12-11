import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import crypto from "crypto";

const LOGO_URL = "https://goamoments.com/images/logo.png";

const sentAt = new Map<string, number>();
const attempts = new Map<string, number>();

const sign = (email: string, code: string, expires: number) =>
  crypto.createHmac("sha256", process.env.OTP_SECRET!).update(`${email}|${code}|${expires}`).digest("hex");

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

const otpTemplate = (otp: string) => `
<body style="margin:0;padding:0;background:#f4f1ea;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ea;padding:32px 12px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#0b0b0b;border:1px solid #d4af37;border-radius:12px;">
        <tr><td align="center" style="padding:32px 24px 22px;border-bottom:1px solid #3a3115;">
          <img src="${LOGO_URL}" width="80" alt="Goa Moments" style="display:block;margin:0 auto 12px;" />
          <div style="font-size:24px;font-weight:bold;letter-spacing:4px;color:#d4af37;">GOA MOMENTS</div>
          <div style="margin-top:6px;font-size:10px;letter-spacing:5px;color:#e8c866;">LUXURY LIVING</div>
        </td></tr>
        <tr><td align="center" style="padding:32px 28px;">
          <h1 style="margin:0 0 12px;font-size:24px;font-weight:normal;color:#ffffff;">Verify your email</h1>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#cfc7b8;">
            Enter this code on the checkout page to continue your membership registration.
          </p>
          <div style="display:inline-block;padding:16px 20px 16px 30px;border:1px solid #d4af37;border-radius:8px;background:#17130a;font-size:34px;font-weight:bold;letter-spacing:10px;color:#f1d77b;">${otp}</div>
          <p style="margin:20px 0 0;font-size:13px;color:#a99f8b;">This code expires in <strong style="color:#ffffff;">10 minutes</strong>.</p>
        </td></tr>
        <tr><td align="center" style="padding:20px 28px 26px;border-top:1px solid #3a3115;font-size:12px;line-height:1.7;color:#8d8575;">
          Never share this code with anyone. If you didn't request it, you can ignore this email.<br />
          Need help? <a href="mailto:info@goamoments.com" style="color:#d4af37;text-decoration:none;">info@goamoments.com</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>`;

export async function POST(req: Request) {
  try {
    if (!process.env.OTP_SECRET) throw new Error("OTP_SECRET is missing");
    const { action, email, code, token } = await req.json();
    const to = String(email ?? "").trim().toLowerCase();
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(to)) return fail("Enter a valid email.");

    if (action === "send") {
      if (Date.now() - (sentAt.get(to) ?? 0) < 60_000) return fail("Please wait a minute before resending.", 429);

      const otp = crypto.randomInt(100000, 1000000).toString();
      const expires = Date.now() + 10 * 60_000;

      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: true,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
      });

      await transporter.sendMail({
        from: '"GOA MOMENTS" <info@goamoments.com>',
        to,
        subject: "Your GOA MOMENTS verification code",
        text: `Your GOA MOMENTS verification code is ${otp}. It expires in 10 minutes.`,
        html: otpTemplate(otp),
      });

      sentAt.set(to, Date.now());
      return NextResponse.json({ token: `${expires}.${sign(to, otp, expires)}` });
    }

    if (action === "verify") {
      const [exp, sig = ""] = String(token ?? "").split(".");
      if (!(Date.now() < Number(exp))) return fail("Code expired. Please resend.");

      const tries = (attempts.get(sig) ?? 0) + 1;
      attempts.set(sig, tries);
      if (tries > 5) return fail("Too many attempts. Please resend.", 429);

      const expected = Buffer.from(sign(to, String(code), Number(exp)));
      const received = Buffer.from(sig);
      if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
        return fail("Incorrect code.");
      }
      return NextResponse.json({ verified: true });
    }

    return fail("Invalid request.");
  } catch (error) {
    console.error("OTP error:", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}