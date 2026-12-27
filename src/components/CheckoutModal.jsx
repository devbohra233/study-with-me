import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Tag, CheckCircle2 } from 'lucide-react';
import { COUPONS, PAYMENT_METHODS } from '../data/plans';

export default function CheckoutModal({ plan, billing, onClose, onComplete }) {
  const [method, setMethod] = useState('upi');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [processing, setProcessing] = useState(false);

  if (!plan) return null;

  const basePrice = plan.oneTime
    ? plan.monthlyPrice
    : billing === 'yearly'
    ? plan.yearlyPrice * 12
    : plan.monthlyPrice;

  const discountAmt = appliedCoupon ? Math.round((basePrice * appliedCoupon.discount) / 100) : 0;
  const total = Math.max(0, basePrice - discountAmt);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    const found = COUPONS[code];
    if (found) {
      setAppliedCoupon(found);
      setCouponError('');
    } else {
      setAppliedCoupon(null);
      setCouponError('Invalid code. Try STUDENT50, FESTIVAL20, REFERRAL15, or FOCUS10.');
    }
  };

  const handlePay = (e) => {
    e.preventDefault();
    setProcessing(true);
    setTimeout(() => {
      onComplete({
        planId: plan.id,
        planName: plan.name,
        billing: plan.oneTime ? 'one-time' : billing,
        amount: total,
        method,
        coupon: appliedCoupon?.code || null,
        date: new Date().toISOString(),
        invoiceId: `FF-${Math.floor(100000 + Math.random() * 900000)}`,
      });
      setProcessing(false);
    }, 650);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.form
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          onClick={(e) => e.stopPropagation()}
          onSubmit={handlePay}
          className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#11141d] text-slate-100 p-6 shadow-2xl space-y-5"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Checkout — {plan.name}</h2>
              <p className="text-xs text-slate-400">Simulated demo checkout · No real charge</p>
            </div>
            <button type="button" onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Payment Methods */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Payment Method
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PAYMENT_METHODS.map((pm) => (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setMethod(pm.id)}
                  className={`px-3 py-2 rounded-xl border text-xs font-medium transition cursor-pointer ${
                    method === pm.id
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-white'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {pm.name}
                </button>
              ))}
            </div>
          </div>

          {/* Coupon Code */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" /> Coupon Code
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="e.g. STUDENT50"
                className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs uppercase outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
              >
                Apply
              </button>
            </div>
            {appliedCoupon && (
              <p className="text-xs text-emerald-400 mt-1.5 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {appliedCoupon.label} applied!
              </p>
            )}
            {couponError && <p className="text-xs text-rose-400 mt-1.5">{couponError}</p>}
          </div>

          {/* Order Summary */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">
                {plan.name} ({plan.oneTime ? 'One-Time' : billing})
              </span>
              <span className="font-mono">₹{basePrice}</span>
            </div>
            {discountAmt > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount ({appliedCoupon.code})</span>
                <span className="font-mono">-₹{discountAmt}</span>
              </div>
            )}
            <div className="border-t border-white/10 pt-2 flex justify-between text-sm font-semibold">
              <span>Total Due (Demo)</span>
              <span className="font-mono">₹{total}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={processing}
            className="w-full py-3 rounded-2xl text-sm font-semibold text-white shadow-xl transition hover:opacity-95 cursor-pointer disabled:opacity-60"
            style={{ background: 'var(--accent)' }}
          >
            {processing ? 'Activating Plan...' : `Complete Demo Payment · ₹${total}`}
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>7-Day Money Back Guarantee · Demo Mode (no real payment)</span>
          </div>
        </motion.form>
      </motion.div>
    </AnimatePresence>
  );
}
