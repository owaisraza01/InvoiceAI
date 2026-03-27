import { useState } from 'react';
import { Check, Loader2, Zap, Crown, User } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    icon: User,
    description: 'Perfect for getting started',
    features: [
      '3 invoices per month',
      '3 proposals per month',
      'Classic template',
      'PDF exports with InvoiceAI branding',
      'Email support (48h response)',
    ],
    cta: 'Current Plan',
    highlighted: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$19',
    period: '/month',
    icon: Zap,
    description: 'For growing freelancers',
    features: [
      'Unlimited invoices & proposals',
      '3 PDF templates (Classic, Professional, Modern)',
      'Custom logo on documents',
      'Brand color customization',
      'InvoiceAI watermark (small)',
      'Priority email support (24h response)',
    ],
    cta: 'Upgrade to Pro',
    highlighted: true,
  },
  {
    id: 'agency',
    name: 'Agency',
    price: '$39',
    period: '/month',
    icon: Crown,
    description: 'For teams and agencies',
    features: [
      'Everything in Pro',
      'White-label PDFs (no branding)',
      'Up to 10 team members with roles',
      'API access with key management',
      'Dedicated support (4h response)',
    ],
    cta: 'Upgrade to Agency',
    highlighted: false,
  },
];

export default function Pricing({ userPlan = 'free' }) {
  const [loadingPlan, setLoadingPlan] = useState(null);

  const handleUpgrade = async (planId) => {
    if (planId === 'free' || planId === userPlan) return;

    setLoadingPlan(planId);
    try {
      const { data } = await api.post('/stripe/create-checkout', { plan: planId });
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      toast.error(err.message || 'Failed to start checkout');
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 bg-mesh min-h-[calc(100vh-64px)] animate-fade-in">
      <div className="text-center mb-16">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          Simple, transparent pricing
        </h1>
        <p className="mt-4 text-xl text-gray-400 max-w-2xl mx-auto">
          Start free and upgrade as your business grows. No hidden fees, cancel anytime.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const isCurrent = plan.id === userPlan;
          const isLoading = loadingPlan === plan.id;

          return (
            <div
              key={plan.id}
              className={`relative rounded-2xl p-8 transition-all duration-500 ${
                plan.highlighted
                  ? 'bg-gradient-to-b from-dark-600 to-dark-800 border border-neon-cyan/30 shadow-neon-cyan scale-[1.03]'
                  : 'glass-card hover:border-dark-500'
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-neon-cyan to-primary text-white text-xs font-bold px-4 py-1 rounded-full uppercase tracking-wider">
                  Most Popular
                </div>
              )}

              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  plan.highlighted ? 'bg-neon-cyan/10 border border-neon-cyan/20' : 'bg-dark-600/50 border border-dark-500/50'
                }`}>
                  <Icon className={`w-5 h-5 ${plan.highlighted ? 'text-neon-cyan' : 'text-primary'}`} />
                </div>
                <h3 className="text-xl font-bold text-white">
                  {plan.name}
                </h3>
              </div>

              <p className="text-sm mb-6 text-gray-500">
                {plan.description}
              </p>

              <div className="mb-8">
                <span className={`text-5xl font-extrabold ${plan.highlighted ? 'text-neon-cyan' : 'text-white'}`}>{plan.price}</span>
                <span className="text-sm ml-1 text-gray-500">
                  {plan.period}
                </span>
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <Check className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                      plan.highlighted ? 'text-neon-cyan' : 'text-primary'
                    }`} />
                    <span className="text-gray-300">{f}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleUpgrade(plan.id)}
                disabled={isCurrent || plan.id === 'free' || isLoading}
                className={`w-full py-3.5 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                  isCurrent
                    ? 'bg-dark-600/50 text-gray-500 cursor-default'
                    : plan.highlighted
                      ? 'btn-primary'
                      : plan.id === 'free'
                        ? 'bg-dark-600/50 text-gray-500 cursor-default'
                        : 'bg-dark-600 text-gray-300 border border-dark-500/50 hover:border-neon-cyan/30 hover:text-neon-cyan'
                } disabled:opacity-70`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : isCurrent ? (
                  'Current Plan'
                ) : (
                  plan.cta
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto mt-20">
        <h2 className="text-2xl font-bold text-white text-center mb-10">Frequently Asked Questions</h2>
        <div className="space-y-4">
          <FAQ
            question="Can I cancel anytime?"
            answer="Yes! You can cancel your subscription at any time. You'll continue to have access until the end of your billing period."
          />
          <FAQ
            question="What happens when I hit the free plan limit?"
            answer="On the free plan, you can create up to 3 invoices and 3 proposals per month. To create more, upgrade to Pro or Agency."
          />
          <FAQ
            question="Do you store my payment information?"
            answer="No. All payments are processed securely through Stripe. We never store your credit card information."
          />
          <FAQ
            question="Can I switch plans?"
            answer="Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately."
          />
        </div>
      </div>
    </div>
  );
}

function FAQ({ question, answer }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="glass-card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left px-6 py-4 flex items-center justify-between"
      >
        <span className="font-medium text-white">{question}</span>
        <span className={`text-gray-500 transition-transform duration-300 ${open ? 'rotate-45' : ''}`}>+</span>
      </button>
      {open && (
        <div className="px-6 pb-4 animate-slide-down">
          <p className="text-sm text-gray-400 leading-relaxed">{answer}</p>
        </div>
      )}
    </div>
  );
}
