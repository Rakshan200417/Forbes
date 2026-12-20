"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { siteConfig } from "@/config/siteConfig";

function LoginCardContent() {
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("path");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"email" | "password">("email");
  const [statusMessage, setStatusMessage] = useState("");

  const contextLabel =
    redirectPath === "/for-you"
      ? "For You"
      : redirectPath === "/reading-list"
      ? "Reading List"
      : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === "email") {
      if (!email.trim()) return;
      setStep("password");
      return;
    }
    setStatusMessage(
      `Ready to sign in as ${email}${
        contextLabel ? ` and open ${contextLabel}` : ""
      }. Backend JWT auth will be connected in Step 6.`
    );
  };

  return (
    <div className="bg-white w-full max-w-[540px] border border-[#EFEFEF] shadow-[0_2px_12px_rgba(0,0,0,0.04)] rounded-[4px] px-8 sm:px-14 py-10 sm:py-12">
      <h1 className="font-serif font-normal text-[30px] sm:text-[32px] leading-tight text-[#181716]">
        Enter Email To Continue
      </h1>
      <p className="text-[14px] leading-[1.55] text-[#4A4A4A] mt-2.5">
        {step === "email"
          ? contextLabel
            ? `Sign in or create an account to access your ${contextLabel}. The email address you provide will be used to create one.`
            : "Don't have an account? The email address you provide will be used to create one."
          : `Enter your password for ${email} to continue.`}
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {step === "email" ? (
          <div>
            <label
              htmlFor="login-email"
              className="block text-[11px] font-medium text-[#767676] mb-1"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full h-[50px] px-4 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#181716] placeholder:text-[#9A9A9A] focus:outline-none focus:border-[#007AC8]"
            />
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="login-password"
                className="block text-[11px] font-medium text-[#767676]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setStatusMessage("");
                }}
                className="text-[11.5px] text-[#007AC8] hover:underline"
              >
                Change email
              </button>
            </div>
            <input
              id="login-password"
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full h-[50px] px-4 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#181716] placeholder:text-[#9A9A9A] focus:outline-none focus:border-[#007AC8]"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={step === "email" ? !email.trim() : !password.trim()}
          className={`w-full h-[48px] rounded-[4px] text-[14.5px] font-semibold transition-colors ${
            (step === "email" ? email.trim() : password.trim())
              ? "bg-[#007AC8] hover:bg-[#005F9E] text-white"
              : "bg-[#EAEAEA] text-[#A0A0A0] cursor-not-allowed"
          }`}
        >
          {step === "email" ? "Continue" : "Sign In"}
        </button>
      </form>

      {statusMessage && (
        <div className="mt-4 p-3 bg-[#F0F8FF] border border-[#007AC8]/30 rounded-[4px] text-[12.5px] text-[#005F9E]">
          {statusMessage}
        </div>
      )}

      {/* Divider */}
      <div className="my-6 flex items-center gap-4">
        <div className="flex-1 h-px bg-[#E5E5E5]" />
        <span className="text-[12px] font-bold text-[#181716]">
          Or Continue With
        </span>
        <div className="flex-1 h-px bg-[#E5E5E5]" />
      </div>

      <p className="text-[11.5px] text-center text-[#555555] mb-5">
        By continuing, you agree to the{" "}
        <Link href="/terms" className="text-[#007AC8] hover:underline">
          Terms of Service
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="text-[#007AC8] hover:underline">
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
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Minimal Dark Masthead Bar (exact match to account.forbes.com/sign-in) */}
      <header className="w-full h-[56px] bg-[#181716] flex items-center justify-center px-4">
        <Link href="/" aria-label={`${siteConfig.brandName} Home`}>
          <img
            src={siteConfig.logos.headerLight}
            alt={siteConfig.brandName}
            className="h-[30px] sm:h-[34px] w-auto"
          />
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="w-full max-w-[540px] h-[420px] border border-[#EFEFEF] rounded-[4px] animate-pulse bg-[#FAFAFA]" />
          }
        >
          <LoginCardContent />
        </Suspense>
      </main>
    </div>
  );
}
