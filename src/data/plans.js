export const PLANS = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Everything you need to start studying calmly.',
    monthlyPrice: 0,
    yearlyPrice: 0,
    oneTime: false,
    badge: null,
    cta: 'Current Free Plan',
    features: [
      'Basic Pomodoro Timer',
      'Stopwatch & Countdown Timer',
      '10 Background Themes',
      '10 Ambient Sounds',
      '20 Copyright-Free Music Tracks',
      'Todo List & Quick Notes',
      'Daily Stats',
      'Dark Mode & Fullscreen Focus Mode',
    ],
  },
  {
    id: 'pro',
    name: 'Focus Pro',
    tagline: 'For dedicated students building daily momentum.',
    monthlyPrice: 149,
    yearlyPrice: 119, // ~20% off
    oneTime: false,
    badge: 'Popular',
    cta: 'Upgrade to Pro',
    features: [
      'Unlimited Timer Sessions',
      '100+ Premium Backgrounds',
      '300+ Copyright-Free Music Tracks',
      '50+ Ambient Sounds',
      'Unlimited Notes & Tasks',
      'Daily, Weekly & Monthly Reports',
      'Calendar Heatmap',
      'Cloud Sync (Demo)',
      'Favorite Themes & Music',
      'Priority Updates',
    ],
  },
  {
    id: 'plus',
    name: 'Focus Plus',
    tagline: 'Ultimate customization, analytics & collaboration.',
    monthlyPrice: 299,
    yearlyPrice: 239, // ~20% off
    oneTime: false,
    badge: 'Most Complete',
    cta: 'Upgrade to Plus',
    features: [
      'Everything in Focus Pro',
      '250+ Premium Themes',
      'Animated & Video Backgrounds',
      '600+ Music Tracks',
      'Study Rooms & Invite Friends',
      'Shared Timer Sessions',
      'Custom Theme Upload',
      'Advanced Analytics & PDF Export',
      'Unlimited Cloud Storage',
      'Offline Access & PWA App',
      'Early Access Features',
    ],
  },
  {
    id: 'lifetime',
    name: 'Lifetime',
    tagline: 'Pay once. Unlock every RienvaStudy feature forever.',
    monthlyPrice: 1999,
    yearlyPrice: 1999,
    oneTime: true,
    badge: 'Best Value',
    cta: 'Get Lifetime Access',
    features: [
      'Everything in Focus Plus unlocked',
      'No monthly or yearly payments',
      'Lifetime feature updates',
      'All future themes & playlists',
      'Priority support badge',
    ],
  },
];

export const COMPARISON_ROWS = [
  { label: 'Pomodoro, Stopwatch & Countdown', free: 'Yes', pro: 'Unlimited', plus: 'Unlimited', lifetime: 'Unlimited' },
  { label: 'Background Themes', free: '10', pro: '100+', plus: '250+', lifetime: 'All (Forever)' },
  { label: 'Animated & Video Backgrounds', free: '—', pro: '—', plus: 'Yes', lifetime: 'Yes' },
  { label: 'Ambient Sounds', free: '10', pro: '50+', plus: '50+ & Presets', lifetime: 'All' },
  { label: 'Copyright-Free Music Tracks', free: '20', pro: '300+', plus: '600+', lifetime: 'All' },
  { label: 'Todo List & Quick Notes', free: 'Basic', pro: 'Unlimited', plus: 'Unlimited', lifetime: 'Unlimited' },
  { label: 'Reports & Calendar Heatmap', free: 'Daily', pro: 'Daily/Wk/Mo', plus: 'Advanced + PDF', lifetime: 'Advanced + PDF' },
  { label: 'Cloud Sync', free: 'Local Only', pro: 'Yes', plus: 'Unlimited', lifetime: 'Unlimited' },
  { label: 'Study Rooms & Shared Timer', free: '—', pro: '—', plus: 'Yes', lifetime: 'Yes' },
  { label: 'Custom Theme Upload', free: '—', pro: '—', plus: 'Yes', lifetime: 'Yes' },
  { label: 'Offline Mode & PWA', free: 'Basic', pro: 'Yes', plus: 'Full', lifetime: 'Full' },
];

export const COUPONS = {
  STUDENT50: { code: 'STUDENT50', discount: 50, label: 'Student Discount (50% off)' },
  FESTIVAL20: { code: 'FESTIVAL20', discount: 20, label: 'Festival Offer (20% off)' },
  REFERRAL15: { code: 'REFERRAL15', discount: 15, label: 'Referral Discount (15% off)' },
  FOCUS10: { code: 'FOCUS10', discount: 10, label: 'Welcome Coupon (10% off)' },
};

export const PAYMENT_METHODS = [
  { id: 'upi', name: 'UPI' },
  { id: 'gpay', name: 'Google Pay' },
  { id: 'razorpay', name: 'Razorpay' },
  { id: 'stripe', name: 'Stripe' },
  { id: 'paypal', name: 'PayPal' },
  { id: 'credit', name: 'Credit Card' },
  { id: 'debit', name: 'Debit Card' },
  { id: 'netbanking', name: 'Net Banking' },
];

export const PRICING_FAQS = [
  {
    q: 'Can I use RienvaStudy for free forever?',
    a: 'Yes! Our Free plan includes the Pomodoro timer, 10 backgrounds, 10 ambient sounds, 20 music tracks, tasks, notes, daily stats, and fullscreen focus mode.',
  },
  {
    q: 'Is there a student discount?',
    a: 'Yes — use coupon code STUDENT50 at checkout for 50% off any plan in this demo checkout.',
  },
  {
    q: 'Can I cancel or switch plans anytime?',
    a: 'Absolutely. You can upgrade, cancel, or renew your subscription directly from your Account panel at any time.',
  },
  {
    q: 'What is the Money Back Guarantee?',
    a: 'All paid plans include a 7-day no-questions-asked money-back guarantee.',
  },
  {
    q: 'Are payments real right now?',
    a: 'No. This frontend SaaS preview uses simulated demo checkout and Local Storage so you can test every Pro, Plus, and Lifetime feature safely without being charged.',
  },
];

const PLAN_RANK = { free: 0, pro: 1, plus: 2, lifetime: 3 };

export function hasPlanAccess(currentPlan = 'free', requiredPlan = 'pro') {
  return (PLAN_RANK[currentPlan] ?? 0) >= (PLAN_RANK[requiredPlan] ?? 1);
}
