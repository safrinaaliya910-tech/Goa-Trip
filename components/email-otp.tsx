"use client";

import { useState, type RefObject } from "react";

type Props = {
  email: string;
  isValid: boolean;
  verified: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onEmailChange: (value: string) => void;
  onVerified: (value: boolean) => void;
};

const field = "w-full border border-border bg-background px-4 py-3 font-[Arial,sans-serif] text-sm text-foreground outline-none focus:border-primary";
const button = "w-full bg-primary px-4 py-3 text-xs font-bold uppercase tracking-widest text-primary-foreground disabled:opacity-50";

export function EmailOtp({ email, isValid, verified, inputRef, onEmailChange, onVerified }: Props) {
  const [token, setToken] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const call = async (action: "send" | "verify") => {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, email, code, token }),
      });
      const data = await res.json();
      if (!res.ok) setMessage(data.error);
      else if (action === "send") {
        setToken(data.token);
        setCode("");
        setMessage("Code sent. Check your inbox and spam folder.");
      } else onVerified(true);
    } catch {
      setMessage("Network error. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="email"
        value={email}
        disabled={loading}
        placeholder="Enter your email"
        autoComplete="email"
        className={field}
        onChange={(e) => {
          onEmailChange(e.target.value);
          onVerified(false);
          setToken("");
          setMessage("");
        }}
      />

      {verified ? (
        <p className="text-xs font-bold text-green-500">✓ Email verified</p>
      ) : !token ? (
        <button type="button" className={button} disabled={!isValid || loading} onClick={() => call("send")}>
          {loading ? "Sending..." : "Verify Email"}
        </button>
      ) : (
        <>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            placeholder="6-digit code"
            className={field}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          <button type="button" className={button} disabled={code.length !== 6 || loading} onClick={() => call("verify")}>
            {loading ? "Please wait..." : "Confirm Code"}
          </button>
          <button type="button" className="text-xs text-primary underline" disabled={loading} onClick={() => call("send")}>
            Resend code
          </button>
        </>
      )}

      {!verified && message && <p className="text-xs text-muted-foreground">{message}</p>}
    </div>
  );
}