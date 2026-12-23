"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { getDashboardPathForRole } from "@/lib/roleRouting";

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SignInModal({ isOpen, onClose }: SignInModalProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"email" | "login" | "register">("email");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setStep("email");
      setErrorMsg("");
      setPassword("");
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleEmailContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned) return;
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleaned }),
      });
      const data = await res.json();
      setStep(res.ok && data.exists ? "login" : "register");
    } catch {
      setErrorMsg("Could not connect to backend API. Ensure Forbes/backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    const endpoint = step === "login" ? "/api/auth/login" : "/api/auth/signup";
    const payload =
      step === "login"
        ? { email: email.trim().toLowerCase(), password }
        : { name: name.trim(), email: email.trim().toLowerCase(), password };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data?.error || "Authentication failed.");
        setLoading(false);
        return;
      }

      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        window.dispatchEvent(new CustomEvent("userProfileUpdated"));
        onClose();
        router.push(getDashboardPathForRole(data.user.role));
      }
    } catch {
      setErrorMsg("Could not connect to backend API.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/70 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Sign In To ${siteConfig.brandName}`}
    >
      <div
        className="bg-white w-full max-w-[540px] max-h-[92vh] overflow-y-auto rounded-[4px] shadow-2xl px-6 sm:px-14 py-7 sm:py-10 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Back Button */}
        <button
          type="button"
          onClick={() => {
            if (step !== "email") {
              setStep("email");
              setErrorMsg("");
            } else {
              onClose();
            }
          }}
          className="inline-flex items-center gap-1 text-[13px] font-medium text-[#333333] hover:text-[#181716] mb-6"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {/* Heading */}
        <h2 className="font-serif font-normal text-[28px] sm:text-[32px] leading-tight text-[#181716]">
          {step === "email"
            ? `Sign In To ${siteConfig.brandName}`
            : step === "login"
            ? "Welcome Back"
            : "Create Free Account"}
        </h2>
        <p className="text-[14px] leading-[1.5] text-[#4A4A4A] mt-2.5">
          {step === "email"
            ? "New users register as a Reader account. Admin, Writer, and Contributor accounts are created by an Admin — sign in with your credentials."
            : step === "login"
            ? `Enter your password for ${email}.`
            : `Create a free Reader account for ${email} to save articles to your Reading List.`}
        </p>

        {/* Form */}
        {step === "email" ? (
          <form onSubmit={handleEmailContinue} className="mt-6 space-y-4">
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full h-[50px] px-4 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#181716] placeholder:text-[#767676] focus:outline-none focus:border-[#007AC8]"
            />
            <button
              type="submit"
              disabled={!email.trim() || loading}
              className={`w-full h-[48px] rounded-[4px] text-[14.5px] font-semibold transition-colors ${
                email.trim() && !loading
                  ? "bg-[#007AC8] hover:bg-[#005F9E] text-white"
                  : "bg-[#EAEAEA] text-[#A0A0A0] cursor-not-allowed"
              }`}
            >
              {loading ? "Checking..." : "Continue"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            {step === "register" && (
              <input
                type="text"
                required
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full h-[50px] px-4 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#181716] placeholder:text-[#767676] focus:outline-none focus:border-[#007AC8]"
              />
            )}
            <input
              type="password"
              required
              minLength={6}
              autoFocus={step === "login"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={step === "register" ? "Create Password (min. 6 chars)" : "Password"}
              className="w-full h-[50px] px-4 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#181716] placeholder:text-[#767676] focus:outline-none focus:border-[#007AC8]"
            />
            <button
              type="submit"
              disabled={!password.trim() || loading}
              className={`w-full h-[48px] rounded-[4px] text-[14.5px] font-semibold transition-colors ${
                password.trim() && !loading
                  ? "bg-[#007AC8] hover:bg-[#005F9E] text-white"
                  : "bg-[#EAEAEA] text-[#A0A0A0] cursor-not-allowed"
              }`}
            >
              {loading
                ? "Please wait..."
                : step === "login"
                ? "Sign In"
                : "Register & Continue"}
            </button>
          </form>
        )}

        {errorMsg && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-[4px] text-[12.5px] text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Divider: Or Continue With */}
        <div className="my-6 flex items-center gap-4">
          <div className="flex-1 h-px bg-[#E5E5E5]" />
          <span className="text-[12px] font-bold text-[#181716]">
            Or Continue With
          </span>
          <div className="flex-1 h-px bg-[#E5E5E5]" />
        </div>

        <p className="text-[11.5px] text-center text-[#555555] mb-5">
          By continuing, you agree to the{" "}
          <Link href="/terms" onClick={onClose} className="text-[#007AC8] hover:underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" onClick={onClose} className="text-[#007AC8] hover:underline">
            Privacy Policy
          </Link>
          .
        </p>

        {/* Social Auth Buttons */}
        <div className="flex items-center justify-center gap-4">
          <button
            type="button"
            aria-label="Continue with Google"
            className="w-[46px] h-[46px] border border-[#E2E2E2] hover:border-[#BDBDBD] rounded-[4px] flex items-center justify-center transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Continue with Apple"
            className="w-[46px] h-[46px] border border-[#E2E2E2] hover:border-[#BDBDBD] rounded-[4px] flex items-center justify-center transition-colors"
          >
            <svg className="w-5 h-5 fill-[#181716]" viewBox="0 0 24 24">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Continue with Facebook"
            className="w-[46px] h-[46px] border border-[#E2E2E2] hover:border-[#BDBDBD] rounded-[4px] flex items-center justify-center transition-colors"
          >
            <svg className="w-5 h-5 fill-[#1877F2]" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
