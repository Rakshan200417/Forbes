"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { siteConfig } from "@/config/siteConfig";
import { getDashboardPathForRole } from "@/lib/roleRouting";

function LoginCardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("path");
  const initialMode = searchParams.get("mode");

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"email" | "login" | "register">(
    initialMode === "register" ? "register" : "email"
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const contextLabel =
    redirectPath === "/for-you"
      ? "For You"
      : redirectPath === "/reading-list"
      ? "Reading List"
      : null;

  const getDestination = (role: string) => {
    const personalDashboard = getDashboardPathForRole(role);
    // Stakeholders (Admin, Super Admin, Writer, Contributor) always land on their personal dashboard
    if (role !== "reader") {
      return personalDashboard;
    }
    // Reader returning from a bookmarked article goes back to that article
    if (redirectPath && redirectPath.startsWith("/news/")) {
      return redirectPath;
    }
    return personalDashboard;
  };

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
      if (res.ok && data.exists) {
        setStep("login");
      } else {
        setStep("register");
      }
    } catch {
      setErrorMsg("Could not reach the backend server. Start Forbes/backend on port 5000.");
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
        setErrorMsg(data?.error || "Authentication failed. Please try again.");
        setLoading(false);
        return;
      }

      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        window.dispatchEvent(new CustomEvent("userProfileUpdated"));
        router.push(getDestination(data.user.role));
      }
    } catch {
      setErrorMsg("Could not connect to backend API. Ensure MySQL and backend are running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white w-full max-w-[540px] border border-[#EFEFEF] shadow-[0_2px_12px_rgba(0,0,0,0.04)] rounded-[4px] px-6 sm:px-14 py-8 sm:py-12">
      <h1 className="font-serif font-normal text-[28px] sm:text-[32px] leading-tight text-[#181716]">
        {step === "email"
          ? "Enter Email To Continue"
          : step === "login"
          ? "Welcome Back"
          : "Create Your Free Account"}
      </h1>
      <p className="text-[14px] leading-[1.55] text-[#4A4A4A] mt-2.5">
        {step === "email"
          ? contextLabel
            ? `Sign in or register as a Reader to access your ${contextLabel}. Staff accounts (Admin, Writer, Contributor) are created by an Admin.`
            : "New visitors register as a Reader account. Admin, Writer, and Contributor accounts are created by an Admin — sign in with your credentials."
          : step === "login"
          ? `Sign in to ${siteConfig.brandName} with ${email}`
          : "Register a free Reader account to bookmark articles to your Reading List. (Staff accounts are created by Admin.)"}
      </p>

      {step === "email" ? (
        <form onSubmit={handleEmailContinue} className="mt-6 space-y-4">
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
            <>
              <div>
                <label
                  htmlFor="register-name"
                  className="block text-[11px] font-medium text-[#767676] mb-1"
                >
                  Full Name
                </label>
                <input
                  id="register-name"
                  type="text"
                  required
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full h-[50px] px-4 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#181716] placeholder:text-[#9A9A9A] focus:outline-none focus:border-[#007AC8]"
                />
              </div>

              <div>
                <label
                  htmlFor="register-email"
                  className="block text-[11px] font-medium text-[#767676] mb-1"
                >
                  Email Address
                </label>
                <input
                  id="register-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-[50px] px-4 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#181716] placeholder:text-[#9A9A9A] focus:outline-none focus:border-[#007AC8]"
                />
              </div>
            </>
          )}

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="login-password"
                className="block text-[11px] font-medium text-[#767676]"
              >
                Password {step === "register" ? "(min. 6 characters)" : ""}
              </label>
              <button
                type="button"
                onClick={() => {
                  setStep("email");
                  setPassword("");
                  setErrorMsg("");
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
              minLength={6}
              autoFocus={step === "login"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={step === "register" ? "Create a password" : "Enter password"}
              className="w-full h-[50px] px-4 border border-[#DCDCDC] rounded-[4px] text-[14.5px] text-[#181716] placeholder:text-[#9A9A9A] focus:outline-none focus:border-[#007AC8]"
            />
          </div>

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

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => {
                setStep(step === "login" ? "register" : "login");
                setErrorMsg("");
              }}
              className="text-[12.5px] text-[#007AC8] hover:underline"
            >
              {step === "login"
                ? "Need a new account? Register instead"
                : "Already registered? Sign in instead"}
            </button>
          </div>
        </form>
      )}

      {errorMsg && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-[4px] text-[12.5px] text-red-700">
          {errorMsg}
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
