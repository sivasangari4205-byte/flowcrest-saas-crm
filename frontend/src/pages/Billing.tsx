import { useEffect, useState } from 'react';
import { CreditCard, Check, Zap, Building2, Rocket, X, Star, AlertCircle } from 'lucide-react';
import { billingApi, Plan, Subscription } from '../api/billing';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PageLoader } from '../components/ui/Spinner';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/format';

// Load Razorpay script
function loadRazorpay(): Promise<boolean> {
  return new Promise(resolve => {
    if ((window as any).Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const PLAN_ICONS: Record<string, typeof Zap> = { starter: Zap, pro: Rocket, enterprise: Building2 };
const PLAN_COLORS: Record<string, string> = {
  starter: 'from-cyan-500/20 to-cyan-500/5 border-cyan-500/30',
  pro: 'from-violet-500/20 to-violet-500/5 border-violet-500/30',
  enterprise: 'from-pink-500/20 to-pink-500/5 border-pink-500/30',
};
const PLAN_BADGE: Record<string, string> = {
  starter: 'bg-cyan-500/20 text-cyan-400',
  pro: 'bg-violet-500/20 text-violet-400',
  enterprise: 'bg-pink-500/20 text-pink-400',
};
const STATUS_COLORS: Record<string, string> = {
  trialing: 'bg-yellow-500/20 text-yellow-400',
  active: 'bg-green-500/20 text-green-400',
  past_due: 'bg-red-500/20 text-red-400',
  canceled: 'bg-gray-500/20 text-gray-400',
};

export default function Billing() {
  const [plans, setPlans] = useState<Record<string, Plan>>({});
  const [sub, setSub] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [activating, setActivating] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([billingApi.getPlans(), billingApi.getSubscription()])
      .then(([p, s]) => { setPlans(p); setSub(s); })
      .finally(() => setLoading(false));
  }, []);

  const handleUpgrade = async (planKey: string) => {
    setActivating(planKey);
    try {
      const order = await billingApi.createOrder(planKey);

      // Demo mode — no Razorpay key configured
      if (order.demo) {
        const updated = await billingApi.activateDemo(planKey);
        setSub(updated);
        toast.success(`✅ ${plans[planKey]?.name} plan activated (demo mode)`);
        return;
      }

      // Real Razorpay checkout
      const loaded = await loadRazorpay();
      if (!loaded) { toast.error('Failed to load Razorpay'); return; }

      const rzp = new (window as any).Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'Flowcrest CRM',
        description: `${order.planName} Plan — Monthly`,
        order_id: order.orderId,
        handler: async (response: any) => {
          try {
            const updated = await billingApi.verifyPayment({
              plan: planKey,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            setSub(updated);
            toast.success(`🎉 ${plans[planKey]?.name} plan activated!`);
          } catch {
            toast.error('Payment verification failed. Contact support.');
          }
        },
        prefill: { name: 'Admin', email: '' },
        theme: { color: '#7C3AED' },
        modal: { ondismiss: () => toast.error('Payment cancelled') },
      });
      rzp.open();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Failed to initiate payment');
    } finally {
      setActivating(null);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Cancel your subscription? You\'ll revert to the free trial.')) return;
    try {
      await billingApi.cancel();
      const updated = await billingApi.getSubscription();
      setSub(updated);
      toast.success('Subscription cancelled');
    } catch { toast.error('Failed to cancel'); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-display font-bold text-[var(--text-primary)] flex items-center gap-2">
          <CreditCard size={20} className="text-violet" /> Subscription & Billing
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">Manage your plan — payments powered by Razorpay</p>
      </div>

      {/* Current Plan */}
      {sub && (
        <Card className="!p-0 overflow-hidden">
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-violet/10 to-transparent">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-neon-gradient flex items-center justify-center shrink-0">
                <Star size={20} className="text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-display font-bold text-lg text-[var(--text-primary)] capitalize">
                    {sub.plan === 'trialing' ? 'Free Trial' : `${sub.plan} Plan`}
                  </h3>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_COLORS[sub.status] || ''}`}>
                    {sub.status}
                  </span>
                </div>
                <p className="text-sm text-[var(--text-muted)] mt-0.5">
                  {sub.seatCount} seats · {sub.currentPeriodEnd ? `Renews ${formatDate(sub.currentPeriodEnd)}` : 'No renewal set'}
                </p>
              </div>
            </div>
            {sub.status === 'active' && (
              <Button variant="danger" size="sm" onClick={handleCancel}>
                <X size={14} /> Cancel Plan
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Razorpay notice */}
      <div className="flex items-start gap-3 p-4 rounded-xl bg-orange-500/5 border border-orange-500/20">
        <AlertCircle size={16} className="text-orange-400 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="text-orange-300 font-medium">Razorpay Integration</p>
          <p className="text-orange-400/80 text-xs mt-0.5">
            Add <code className="bg-white/5 px-1 rounded font-mono">RAZORPAY_KEY_ID</code> and <code className="bg-white/5 px-1 rounded font-mono">RAZORPAY_KEY_SECRET</code> to <code className="bg-white/5 px-1 rounded font-mono">backend/.env</code> to enable real payments.
            Without keys, plans activate in <strong>demo mode</strong> instantly.
          </p>
        </div>
      </div>

      {/* Plans */}
      <div>
        <h2 className="font-display font-semibold text-[var(--text-primary)] mb-4">Choose a Plan</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {Object.entries(plans).map(([key, plan]) => {
            const Icon = PLAN_ICONS[key] || Zap;
            const isCurrentPlan = sub?.plan === key && sub?.status === 'active';
            return (
              <Card key={key} className={`!p-0 overflow-hidden border bg-gradient-to-b ${PLAN_COLORS[key]} ${isCurrentPlan ? 'ring-2 ring-violet' : ''}`}>
                <div className="p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${PLAN_BADGE[key]}`}>
                        <Icon size={20} />
                      </div>
                      <div>
                        <p className="font-display font-bold text-[var(--text-primary)]">{plan.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">{plan.seats} seats</p>
                      </div>
                    </div>
                    {isCurrentPlan && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-violet/20 text-violet">Current</span>
                    )}
                  </div>
                  <div>
                    <span className="font-display text-3xl font-bold text-[var(--text-primary)]">₹{plan.price.toLocaleString()}</span>
                    <span className="text-sm text-[var(--text-muted)]">/month</span>
                  </div>
                  <ul className="space-y-2">
                    {plan.features.map(f => (
                      <li key={f} className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                        <Check size={14} className="text-green-400 shrink-0" />{f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="w-full"
                    variant={isCurrentPlan ? 'secondary' : 'primary'}
                    disabled={isCurrentPlan}
                    isLoading={activating === key}
                    onClick={() => handleUpgrade(key)}
                  >
                    {isCurrentPlan ? '✓ Active Plan' : `Upgrade to ${plan.name}`}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
