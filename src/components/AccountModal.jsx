import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Crown, Download, RotateCcw } from 'lucide-react';
import { PLANS } from '../data/plans';

export default function AccountModal({
  open,
  onClose,
  currentPlan,
  subStatus,
  invoices,
  onOpenPricing,
  onCancelPlan,
  onRenewPlan,
  onOpenAdmin,
}) {
  const planObj = PLANS.find((p) => p.id === currentPlan) || PLANS[0];

  const downloadInvoice = (inv) => {
    const content = [
      'RienvaStudy — Demo Invoice',
      `Invoice ID: ${inv.invoiceId}`,
      `Date: ${new Date(inv.date).toLocaleString()}`,
      `Plan: ${inv.planName} (${inv.billing})`,
      `Payment Method: ${inv.method.toUpperCase()}`,
      inv.coupon ? `Coupon: ${inv.coupon}` : '',
      `Total Paid (Demo): INR ${inv.amount}`,
    ]
      .filter(Boolean)
      .join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.invoiceId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#11141d] text-slate-100 p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Account &amp; Billing</h2>
              <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Subscription Status */}
            <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{planObj.name} Plan</div>
                  <div className="text-xs text-slate-400">
                    Status:{' '}
                    <span className={subStatus === 'cancelled' ? 'text-amber-400' : 'text-emerald-400'}>
                      {subStatus === 'cancelled' ? 'Cancelled (Active until end)' : 'Active'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    onClose();
                    onOpenPricing();
                  }}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                  style={{ background: 'var(--accent)' }}
                >
                  Upgrade Plan
                </button>
                {currentPlan !== 'free' && currentPlan !== 'lifetime' && subStatus !== 'cancelled' && (
                  <button
                    onClick={onCancelPlan}
                    className="px-3 py-1.5 rounded-xl text-xs border border-white/15 hover:bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
                {subStatus === 'cancelled' && (
                  <button
                    onClick={onRenewPlan}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Renew
                  </button>
                )}
              </div>
            </div>

            {/* Billing History */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                Billing History &amp; Invoices
              </h3>
              {invoices.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center rounded-2xl border border-white/10 bg-white/[0.02]">
                  No invoices yet. Upgrade to a paid plan to see demo invoices here.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {invoices.map((inv) => (
                    <div
                      key={inv.invoiceId}
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-xs"
                    >
                      <div>
                        <div className="font-semibold">
                          {inv.planName} · ₹{inv.amount}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {inv.invoiceId} · {new Date(inv.date).toLocaleDateString()} · {inv.method.toUpperCase()}
                        </div>
                      </div>
                      <button
                        onClick={() => downloadInvoice(inv)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Invoice
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-white/10 flex justify-between items-center text-xs">
              <span className="text-slate-400">Demo SaaS billing stored locally.</span>
              <button
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
                className="text-[var(--accent)] hover:underline cursor-pointer"
              >
                Open Admin Panel →
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
