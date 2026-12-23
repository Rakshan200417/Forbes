"use client";

import React, { useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Mail, MapPin, Phone, Send, CheckCircle2 } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

export default function ContactUsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Editorial Inquiry");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not submit your message.");
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setError("Could not connect to server. Please ensure the backend is running.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      {/* Hero Header */}
      <section className="w-full bg-[#181716] text-white py-14 px-4">
        <div className="max-w-[1060px] mx-auto">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#DC0000]">
            GET IN TOUCH
          </p>
          <h1 className="font-serif font-bold text-[34px] sm:text-[44px] leading-tight mt-2">
            Contact {siteConfig.brandName}
          </h1>
          <p className="text-[15.5px] text-white/80 max-w-[640px] mt-3 leading-relaxed">
            Have a news tip, editorial question, subscription request, or partnership inquiry? Send us a message and our team will respond promptly.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-[1060px] w-full mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-10">
          {/* Contact Form */}
          <div className="bg-white border border-[#E5E5E5] rounded-[4px] p-6 sm:p-8 shadow-2xs">
            <h2 className="font-serif font-bold text-[22px] text-[#181716] mb-1">
              Send Us a Message
            </h2>
            <p className="text-[13.5px] text-[#555555] mb-6">
              All messages are delivered directly to our editorial and operations desk.
            </p>

            {submitted ? (
              <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-[4px] text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-[20px] text-[#181716]">
                  Message Received
                </h3>
                <p className="text-[13.5px] text-[#4A4A4A] mt-1.5">
                  Thank you for contacting {siteConfig.brandName}. Our team will review your submission shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 px-5 py-2 bg-[#181716] text-white text-[13px] font-semibold rounded-[4px]"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full h-[44px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14px] focus:outline-none focus:border-[#181716]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@example.com"
                      className="w-full h-[44px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14px] focus:outline-none focus:border-[#181716]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                    Topic / Subject
                  </label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full h-[44px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14px] bg-white focus:outline-none focus:border-[#181716]"
                  >
                    <option value="Editorial Inquiry">Editorial Inquiry</option>
                    <option value="Share a News Tip">Share a News Tip</option>
                    <option value="Corrections & Feedback">Corrections &amp; Feedback</option>
                    <option value="Subscription Support">Subscription Support</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write your message here..."
                    className="w-full p-3.5 border border-[#DCDCDC] rounded-[4px] text-[14px] focus:outline-none focus:border-[#181716]"
                  />
                </div>

                {error && (
                  <p className="text-[13px] text-red-600 font-medium">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 bg-[#DC0000] hover:bg-[#B30000] text-white text-[14px] font-semibold px-7 py-3 rounded-[4px] transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? "Sending..." : "Submit Message"}</span>
                </button>
              </form>
            )}
          </div>

          {/* Contact Info Sidebar */}
          <aside className="space-y-5">
            <div className="bg-[#F7F7F7] border border-[#E5E5E5] rounded-[4px] p-6 space-y-5">
              <h3 className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#181716] border-b border-[#E2E2E2] pb-2.5">
                Newsroom Directory
              </h3>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#DC0000] mt-1 shrink-0" />
                <div>
                  <p className="text-[12.5px] font-bold text-[#181716]">
                    Editorial &amp; News Tips
                  </p>
                  <p className="text-[13px] text-[#555555]">
                    editorial@forbesnews.com
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#DC0000] mt-1 shrink-0" />
                <div>
                  <p className="text-[12.5px] font-bold text-[#181716]">
                    Reader Support
                  </p>
                  <p className="text-[13px] text-[#555555]">
                    Monday – Friday, 9:00 AM – 6:00 PM EST
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#DC0000] mt-1 shrink-0" />
                <div>
                  <p className="text-[12.5px] font-bold text-[#181716]">
                    Global Headquarters
                  </p>
                  <p className="text-[13px] text-[#555555]">
                    499 Washington Blvd, Jersey City, NJ
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
