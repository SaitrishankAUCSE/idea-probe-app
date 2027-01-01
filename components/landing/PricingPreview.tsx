"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Sparkles, Zap } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { PLAN_LIST } from "@/lib/plans";

const plans = PLAN_LIST.map((plan) => ({
  name: plan.name,
  price: plan.priceLabel,
  period: plan.billingLabel,
  description: plan.description,
  features: plan.features,
  cta: plan.id === "free" ? "Get Started" : `Upgrade to ${plan.name}`,
  priceId: plan.id,
  popular: Boolean(plan.popular),
}));

export function PricingPreview() {
  const { user } = useAuth();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Simple, honest <span className="gradient-text">pricing</span>
          </h2>
          <p className="text-foreground-secondary text-lg max-w-xl mx-auto">
            Start free. Pay once for lifetime Pro or Visionary access — no recurring fees.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((plan, index) => (
            <div
              key={plan.name}
              className={`relative glass rounded-2xl p-8 transition-all duration-700 flex flex-col justify-between ${
                plan.popular
                  ? "border-primary/40 ring-1 ring-primary/20 shadow-[0_0_30px_rgba(22,163,74,0.05)]"
                  : "border-border"
              } ${
                isVisible
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-8"
              }`}
              style={{ transitionDelay: `${index * 200}ms` }}
            >
              <div>
                {/* Popular badge */}
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full gradient-primary text-white text-sm font-semibold flex items-center gap-1.5 shadow-md">
                    <Sparkles className="w-3.5 h-3.5" />
                    Popular
                  </div>
                )}

                {/* Plan name */}
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    {plan.popular ? (
                      <Zap className="w-5 h-5 text-primary" />
                    ) : null}
                    <h3 className="text-lg font-semibold text-foreground">
                      {plan.name}
                    </h3>
                  </div>
                  <p className="text-sm text-foreground-tertiary">
                    {plan.description}
                  </p>
                </div>

                {/* Price */}
                <div className="mb-8">
                  <span className="text-4xl font-bold text-foreground">
                    {plan.price}
                  </span>
                  <span className="text-foreground-secondary ml-1 text-sm">
                    {plan.period}
                  </span>
                </div>

                {/* Features list */}
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-3 text-foreground-secondary"
                    >
                      <Check
                        className={`w-4 h-4 flex-shrink-0 ${
                          plan.popular ? "text-primary" : "text-success"
                        }`}
                      />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* CTA button */}
              <Link
                href={
                  plan.priceId === "free"
                    ? (user ? "/validate" : "/signup")
                    : (user ? "/pricing" : "/signup")
                }
                className={`block text-center py-3.5 px-4 rounded-[4px] font-semibold text-[13px] transition-all duration-200 hover:-translate-y-px ${
                  plan.priceId === "visionary"
                    ? "bg-gradient-to-r from-[#0D3B2E] to-[#206B53] text-white shadow-[0_10px_24px_rgba(32,107,83,0.28)]"
                    : plan.priceId === "pro"
                    ? "bg-gradient-to-r from-[#080808] to-[#2B2E31] text-white shadow-[0_10px_24px_rgba(0,0,0,0.22)]"
                    : "bg-white text-[#111111] border border-black/[0.22] hover:bg-[#111111] hover:text-white"
                }`}
              >
                {plan.priceId === "free" && user ? "Validate an Idea" : plan.cta}
              </Link>
            </div>
          ))}
        </div>

        {/* Link to full pricing page */}
        <div className="text-center mt-8">
          <Link
            href="/pricing"
            className="text-sm text-foreground-tertiary hover:text-foreground-secondary transition-colors underline underline-offset-4"
          >
            View full pricing comparison →
          </Link>
        </div>
      </div>
    </section>
  );
}
