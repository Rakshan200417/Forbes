"use client";

import React, { useState } from "react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import { Megaphone, TrendingUp, Globe, CheckCircle2, Send } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";

export default function AdvertisePage() {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [serviceOption, setServiceOption] = useState("Display Banner Advertising");
  const [requirements, setRequirements] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/advertise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          company,
          email,
          phone,
          whatsapp,
          service_option: serviceOption,
          requirements,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not submit your inquiry.");
        setSubmitting(false);
        return;
      }
      setSubmitted(true);
      setName("");
      setCompany("");
      setEmail("");
      setPhone("");
      setWhatsapp("");
      setRequirements("");
    } catch {
      setError("Could not connect to server. Please ensure the backend is running.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      {/* Dark Hero */}
      <section className="w-full bg-[#181716] text-white py-14 px-4">
        <div className="max-w-[1060px] mx-auto">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#DC0000]">
            MEDIA KIT &amp; PARTNERSHIPS
          </p>
          <h1 className="font-serif font-bold text-[34px] sm:text-[44px] leading-tight mt-2">
            Advertise With {siteConfig.brandName}
          </h1>
          <p className="text-[15.5px] text-white/80 max-w-[660px] mt-3 leading-relaxed">
            Reach global decision-makers, C-suite executives, investors, and entrepreneurs through high-impact display placements, sponsored features, and newsletter sponsorships.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-[1060px] w-full mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* Value Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Globe,
              title: "High-Impact Display Ads",
              desc: "Premium leaderboard, in-feed, and category sponsorships across desktop and mobile.",
            },
            {
              icon: Megaphone,
              title: "Sponsored Editorial",
              desc: "Custom BrandVoice stories crafted to showcase your executive thought leadership.",
            },
            {
              icon: TrendingUp,
              title: "Newsletter Sponsorships",
              desc: "Dedicated placements inside our daily and category-focused subscriber briefings.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="border border-[#E5E5E5] rounded-[4px] p-6 bg-[#FAFAFA]"
              >
                <Icon className="w-6 h-6 text-[#DC0000] mb-3" />
                <h2 className="font-serif font-bold text-[18px] text-[#181716]">
                  {item.title}
                </h2>
                <p className="text-[13.5px] text-[#555555] mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Lead Capture Form */}
        <div className="bg-white border border-[#E5E5E5] rounded-[4px] p-6 sm:p-9 shadow-2xs">
          <h2 className="font-serif font-bold text-[24px] text-[#181716]">
            Request Advertising Proposal
          </h2>
          <p className="text-[13.5px] text-[#555555] mt-1 mb-6">
            Share your campaign goals and our commercial partnerships team will contact you with rates and availability.
          </p>

          {submitted ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-[4px] text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
              <h3 className="font-serif font-bold text-[20px] text-[#181716]">
                Advertising Inquiry Submitted
              </h3>
              <p className="text-[13.5px] text-[#4A4A4A] mt-1.5">
                Thank you! Our partnerships team has received your request and will reach out shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-5 px-5 py-2 bg-[#181716] text-white text-[13px] font-semibold rounded-[4px]"
              >
                Submit Another Inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full h-[44px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14px] focus:outline-none focus:border-[#181716]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                    Company / Brand
                  </label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Company name"
                    className="w-full h-[44px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14px] focus:outline-none focus:border-[#181716]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full h-[44px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14px] focus:outline-none focus:border-[#181716]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full h-[44px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14px] focus:outline-none focus:border-[#181716]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                    WhatsApp (Optional)
                  </label>
                  <input
                    type="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full h-[44px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14px] focus:outline-none focus:border-[#181716]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                  Advertising Package
                </label>
                <select
                  value={serviceOption}
                  onChange={(e) => setServiceOption(e.target.value)}
                  className="w-full h-[44px] px-3.5 border border-[#DCDCDC] rounded-[4px] text-[14px] bg-white focus:outline-none focus:border-[#181716]"
                >
                  <option value="Display Banner Advertising">Display Banner Advertising</option>
                  <option value="Sponsored Content / BrandVoice">Sponsored Content / BrandVoice</option>
                  <option value="Newsletter Sponsorship">Newsletter Sponsorship</option>
                  <option value="Homepage Takeover">Homepage Takeover</option>
                  <option value="Custom Partnership">Custom Partnership</option>
                </select>
              </div>

              <div>
                <label className="block text-[11.5px] font-bold uppercase tracking-wider text-[#555555] mb-1.5">
                  Campaign Goals &amp; Requirements
                </label>
                <textarea
                  rows={4}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Tell us about your target audience, timeline, and budget..."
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
                <span>{submitting ? "Submitting..." : "Submit Advertising Inquiry"}</span>
              </button>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
