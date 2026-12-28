import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  ShieldCheck,
  ArrowLeft,
  ChevronDown,
  Sparkles,
  Tag,
  Star,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import { PLANS, COMPARISON_ROWS, PRICING_FAQS } from '../data/plans';

const PRICING_TESTIMONIALS = [
  { quote: 'RienvaStudy Pro turned my exam prep into a calm daily ritual.', author: 'Dev Bohra' },
  { quote: 'The ambient mixer and heatmaps alone are worth every rupee.', author: 'Ruhi Singh' },
  { quote: 'Simple, distraction-free, and genuinely keeps me consistent.', author: 'Aarav Sharma' },
];

export default function PricingPage({
  currentPlan,
  onSelectPlan,
  onBack,
  isLightTheme = false,
}) {
  const [billing, setBilling] = useState('monthly'); // 'monthly' | 'yearly'
  const [openFaq, setOpenFaq] = useState(0);

  const cardSurface = isLightTheme
    ? 'bg-white/80 border-slate-900/10 text-slate-900 shadow-lg shadow-slate-900/5'
    : 'bg-black/40 border-white/12 text-slate-100 shadow-2xl shadow-black/40';
  const muted = isLightTheme ? 'text-slate-600' : 'text-slate-300/80';

  return (
    <div className="min-h-screen w-full px-4 sm:px-6 lg:px-8 py-6 max-w-7xl mx-auto">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 mb-10">
        <button
          onClick={onBack}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border backdrop-blur-xl text-xs sm:text-sm font-medium transition hover:scale-105 cursor-pointer ${cardSurface}`}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to RienvaStudy</span>
        </button>
        <div className="flex items-center gap-2.5">
          <BrandLogo className="w-8 h-8" />
          <span className="font-semibold tracking-tight">RienvaStudy Plans</span>
        </div>
      </header>

      {/* Hero */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider mb-3"
          style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <Sparkles className="w-3 h-3" /> Demo SaaS Pricing
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-3">
          Simple, transparent pricing
        </h1>
        <p className={`text-sm sm:text-base ${muted}`}>
          Keep studying free forever, or unlock premium themes, unlimited analytics, cloud sync, and more.
        </p>

        {/* Monthly / Yearly Toggle */}
        <div className="inline-flex items-center gap-2 p-1.5 rounded-full border border-white/15 bg-black/30 backdrop-blur-xl mt-6">
          <button
            onClick={() => setBilling('monthly')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
              billing === 'monthly' ? 'bg-white text-slate-900 shadow' : 'text-white/75 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBilling('yearly')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
              billing === 'yearly' ? 'bg-white text-slate-900 shadow' : 'text-white/75 hover:text-white'
            }`}
          >
            <span>Yearly</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
        {PLANS.map((plan, idx) => {
          const isCurrent = currentPlan === plan.id;
          const isHighlighted = plan.id === 'plus';
          const price = plan.oneTime
            ? plan.monthlyPrice
            : billing === 'yearly'
            ? plan.yearlyPrice
            : plan.monthlyPrice;

          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className={`relative rounded-3xl border backdrop-blur-2xl p-6 flex flex-col ${cardSurface} ${
                isHighlighted ? 'ring-2 ring-[var(--accent)]' : ''
              }`}
            >
              {plan.badge && (
                <span
                  className="absolute -top-3 left-6 px-3 py-0.5 rounded-full text-[10px] font-semibold text-white shadow-md"
                  style={{ background: 'var(--accent)' }}
                >
                  {plan.badge}
                </span>
              )}

              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className={`text-xs mt-1 min-h-[2rem] ${muted}`}>{plan.tagline}</p>

              <div className="my-5 flex items-baseline gap-1">
                <span className="font-mono-clock text-4xl font-bold">₹{price}</span>
                <span className={`text-xs ${muted}`}>
                  {plan.id === 'free'
                    ? 'forever'
                    : plan.oneTime
                    ? 'one-time'
                    : billing === 'yearly'
                    ? '/mo (billed yearly)'
                    : '/month'}
                </span>
              </div>

              <button
                onClick={() => onSelectPlan(plan, billing)}
                disabled={isCurrent}
                className={`w-full py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition cursor-pointer mb-5 ${
                  isCurrent
                    ? 'bg-white/10 text-white/60 cursor-default'
                    : isHighlighted || plan.id === 'lifetime'
                    ? 'text-white shadow-lg hover:scale-[1.02]'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
                style={
                  !isCurrent && (isHighlighted || plan.id === 'lifetime')
                    ? { background: 'var(--accent)' }
                    : undefined
                }
              >
                {isCurrent ? 'Current Plan' : plan.cta}
              </button>

              <ul className="space-y-2 text-xs flex-1">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                    <span className={muted}>{feat}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          );
        })}
      </div>

      {/* Discounts Banner */}
      <div className={`rounded-3xl border backdrop-blur-2xl p-6 mb-16 ${cardSurface}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold">Discounts &amp; Coupon Codes</h3>
              <p className={`text-xs ${muted}`}>
                Apply these codes at checkout for instant demo savings.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px] font-mono">
            {[
              { code: 'STUDENT50', label: '50% Student' },
              { code: 'FESTIVAL20', label: '20% Festival' },
              { code: 'REFERRAL15', label: '15% Referral' },
              { code: 'FOCUS10', label: '10% Welcome' },
            ].map((c) => (
              <span
                key={c.code}
                className="px-3 py-1 rounded-full border border-white/15 bg-white/5"
              >
                <strong>{c.code}</strong> · {c.label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Feature Comparison Table */}
      <div className={`rounded-3xl border backdrop-blur-2xl p-6 mb-16 overflow-x-auto ${cardSurface}`}>
        <h2 className="text-xl font-semibold mb-5">Feature Comparison</h2>
        <table className="w-full text-left text-xs sm:text-sm min-w-[600px]">
          <thead>
            <tr className="border-b border-white/10">
              <th className="py-3 pr-4 font-semibold">Feature</th>
              <th className="py-3 px-3 text-center">Free</th>
              <th className="py-3 px-3 text-center">Pro</th>
              <th className="py-3 px-3 text-center" style={{ color: 'var(--accent)' }}>Plus</th>
              <th className="py-3 pl-3 text-center">Lifetime</th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON_ROWS.map((row) => (
              <tr key={row.label} className="border-b border-white/5">
                <td className="py-3 pr-4 font-medium">{row.label}</td>
                <td className={`py-3 px-3 text-center ${muted}`}>{row.free}</td>
                <td className={`py-3 px-3 text-center ${muted}`}>{row.pro}</td>
                <td className="py-3 px-3 text-center font-medium">{row.plus}</td>
                <td className="py-3 pl-3 text-center font-medium">{row.lifetime}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Guarantee + Testimonials */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 mb-16">
        <div className={`rounded-3xl border backdrop-blur-2xl p-6 flex flex-col items-center justify-center text-center ${cardSurface}`}>
          <ShieldCheck className="w-10 h-10 mb-3 text-emerald-400" />
          <h3 className="text-sm font-semibold mb-1">7-Day Money Back Guarantee</h3>
          <p className={`text-xs ${muted}`}>
            Try Pro, Plus, or Lifetime risk-free. Cancel anytime with one click.
          </p>
        </div>

        {PRICING_TESTIMONIALS.map((t) => (
          <div key={t.author} className={`rounded-3xl border backdrop-blur-2xl p-6 flex flex-col justify-between gap-3 ${cardSurface}`}>
            <div>
              <div className="flex gap-0.5 text-amber-400 mb-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <p className="text-xs sm:text-sm italic leading-relaxed">“{t.quote}”</p>
            </div>
            <div className={`text-xs font-semibold ${muted}`}>— {t.author}</div>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto mb-12">
        <h2 className="text-2xl font-semibold text-center mb-6">Frequently Asked Questions</h2>
        <div className="space-y-2.5">
          {PRICING_FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q} className={`rounded-2xl border backdrop-blur-2xl overflow-hidden ${cardSurface}`}>
                <button
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left text-sm font-medium cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && <div className={`px-5 pb-4 text-xs sm:text-sm leading-relaxed ${muted}`}>{item.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
