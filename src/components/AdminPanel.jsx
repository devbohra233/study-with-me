import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Users, IndianRupee, Crown, Tag, Plus } from 'lucide-react';
import { COUPONS, PLANS } from '../data/plans';

const TABS = ['Overview', 'Users', 'Coupons', 'Plans', 'Payments'];

const DEMO_USERS = [
  { name: 'Dev Bohra', email: 'dev@example.com', plan: 'Lifetime', status: 'Active' },
  { name: 'Ruhi Singh', email: 'ruhi@example.com', plan: 'Focus Plus', status: 'Active' },
  { name: 'Aarav Sharma', email: 'aarav@example.com', plan: 'Focus Pro', status: 'Active' },
  { name: 'Priya Verma', email: 'priya@example.com', plan: 'Free', status: 'Active' },
  { name: 'Arjun Patel', email: 'arjun@example.com', plan: 'Focus Pro', status: 'Active' },
];

export default function AdminPanel({ open, onClose, invoices }) {
  const [tab, setTab] = useState('Overview');
  const [coupons, setCoupons] = useState(() => Object.values(COUPONS));
  const [newCode, setNewCode] = useState('');
  const [newPct, setNewPct] = useState(25);
  const [refunded, setRefunded] = useState([]);

  const extraRevenue = invoices.reduce((sum, inv) => sum + (inv.amount || 0), 0);

  const addCoupon = (e) => {
    e.preventDefault();
    const code = newCode.trim().toUpperCase();
    if (!code) return;
    setCoupons((prev) => [{ code, discount: newPct, label: `Custom (${newPct}% off)` }, ...prev]);
    setNewCode('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#11141d] text-slate-100 p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Admin Panel (Demo)</h2>
                <p className="text-xs text-slate-400">
                  Manage users, subscriptions, revenue, coupons, plans, payments, refunds &amp; reports.
                </p>
              </div>
              <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-white/10 pb-3">
              {TABS.map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                    tab === t ? 'text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                  style={tab === t ? { background: 'var(--accent)' } : undefined}
                >
                  {t}
                </button>
              ))}
            </div>

            {tab === 'Overview' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { icon: Users, label: 'Demo Users', value: '1,248' },
                  { icon: Crown, label: 'Active Subs', value: String(312 + invoices.length) },
                  { icon: IndianRupee, label: 'MRR (Demo)', value: `₹${(48200 + extraRevenue).toLocaleString()}` },
                  { icon: Tag, label: 'Coupons', value: String(coupons.length) },
                ].map((k) => {
                  const Icon = k.icon;
                  return (
                    <div key={k.label} className="p-4 rounded-2xl border border-white/10 bg-white/[0.03]">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                        <Icon className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                        <span>{k.label}</span>
                      </div>
                      <div className="font-mono-clock text-xl font-bold">{k.value}</div>
                    </div>
                  );
                })}
              </div>
            )}

            {tab === 'Users' && (
              <div className="space-y-2">
                {DEMO_USERS.map((u) => (
                  <div key={u.email} className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-xs">
                    <div>
                      <div className="font-semibold">{u.name}</div>
                      <div className="text-slate-400">{u.email}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                        {u.plan}
                      </span>
                      <span className="text-emerald-400">{u.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === 'Coupons' && (
              <div className="space-y-4">
                <form onSubmit={addCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="New coupon code"
                    className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs uppercase outline-none"
                  />
                  <input
                    type="number"
                    min="5"
                    max="90"
                    value={newPct}
                    onChange={(e) => setNewPct(Number(e.target.value) || 10)}
                    className="w-20 px-3 py-2 rounded-xl bg-black/30 border border-white/15 text-xs text-center outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer"
                    style={{ background: 'var(--accent)' }}
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </form>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {coupons.map((c) => (
                    <div key={c.code} className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-xs">
                      <span className="font-mono font-semibold">{c.code}</span>
                      <span className="text-emerald-400">{c.discount}% off</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'Plans' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PLANS.map((p) => (
                  <div key={p.id} className="p-4 rounded-2xl border border-white/10 bg-white/[0.03] text-xs">
                    <div className="flex justify-between font-semibold text-sm mb-1">
                      <span>{p.name}</span>
                      <span className="font-mono">₹{p.monthlyPrice}</span>
                    </div>
                    <p className="text-slate-400">{p.tagline}</p>
                  </div>
                ))}
              </div>
            )}

            {tab === 'Payments' && (
              <div className="space-y-2">
                {invoices.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">
                    No demo payments recorded yet.
                  </p>
                ) : (
                  invoices.map((inv) => {
                    const isRef = refunded.includes(inv.invoiceId);
                    return (
                      <div key={inv.invoiceId} className="flex items-center justify-between px-4 py-2.5 rounded-xl border border-white/10 bg-white/[0.03] text-xs">
                        <div>
                          <div className="font-semibold">
                            {inv.invoiceId} — {inv.planName} (₹{inv.amount})
                          </div>
                          <div className="text-slate-400">{inv.method.toUpperCase()}</div>
                        </div>
                        <button
                          disabled={isRef}
                          onClick={() => setRefunded((r) => [...r, inv.invoiceId])}
                          className={`px-3 py-1 rounded-lg text-[11px] cursor-pointer ${
                            isRef ? 'bg-amber-500/20 text-amber-300' : 'bg-white/10 hover:bg-white/20'
                          }`}
                        >
                          {isRef ? 'Refunded' : 'Issue Refund'}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
