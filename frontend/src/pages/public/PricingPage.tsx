import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  DollarSign,
  HelpCircle,
  Percent,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { formatCurrency } from '../../config/appConfig';
import { BootstrapData, SubscriptionPlan } from '../../types';
import { Badge, Button, Card } from '../../components/ui/CommonUI';

interface PricingPageProps {
  bootstrap: BootstrapData | null;
  onNavigate: (path: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({ bootstrap, onNavigate }) => {
  const plans = bootstrap?.plans || [];
  const settings = bootstrap?.settings;
  const currencySymbol = settings?.CURRENCY_SYMBOL || '$';

  // Interactive Commission Calculator state
  const [calcJobAmount, setCalcJobAmount] = useState<number>(250);
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    plans[0]?.Plan_ID || 'PLN-STARTER'
  );

  const activeCalcPlan: SubscriptionPlan | undefined = plans.find(
    (p) => p.Plan_ID === selectedPlanId
  ) || plans[0];

  const commissionPct = activeCalcPlan ? activeCalcPlan.Commission_Pct : 12;
  const minFee = activeCalcPlan ? activeCalcPlan.Min_Commission_Fee || 5 : 5;
  const rawCommission = (calcJobAmount * commissionPct) / 100;
  const computedCommission = Math.max(minFee, Math.round(rawCommission * 100) / 100);
  const netProviderEarnings = Math.max(0, Math.round((calcJobAmount - computedCommission) * 100) / 100);

  const providerFaqs = [
    {
      q: 'When is the completed-job commission charged?',
      a: 'Commission is billed only AFTER the customer confirms job completion in their dashboard. You never pay commission for unaccepted quotes, cancelled jobs, or unfulfilled leads.'
    },
    {
      q: 'How do I pay subscription fees and commissions?',
      a: 'In accordance with our zero-cost, transparent Google environment, payment instructions (Bank Transfer / UPI / Admin Payment link) are shown in your Provider Dashboard. Simply submit your payment reference or receipt for rapid Admin approval.'
    },
    {
      q: 'What happens if my subscription expires?',
      a: 'When a subscription lapses, your existing jobs and profile remain safe, but lead dispatch in your target localities pauses until renewal payment verification.'
    },
    {
      q: 'Can I cover additional localities later?',
      a: 'Yes! Upgrade to Growth or Pro tiers to expand your verified neighbourhood coverage across up to 10 localities.'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* HEADER */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <Badge tone="blue">Transparent Provider Model</Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Predictable Subscription + Success-Based Job Commission
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          No bidding wars. No paying for dead leads. Access pre-qualified local demand signals,
          build trust with an audited Verified Badge, and pay commission only when you get paid.
        </p>
      </div>

      {/* SUBSCRIPTION PLAN TIERS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan, idx) => {
          const isFeatured = idx === 1; // Middle tier (Growth) highlighted
          return (
            <Card
              key={plan.Plan_ID}
              className={`flex flex-col justify-between relative rounded-2xl transition-all ${
                isFeatured
                  ? 'border-blue-600 shadow-md ring-2 ring-blue-600/20'
                  : 'border-slate-200'
              }`}
            >
              {isFeatured && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Most Popular for Local Specialists
                </div>
              )}

              <div className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{plan.Name}</h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Billed {plan.Billing_Cycle.toLowerCase()} &bull; Up to {plan.Max_Localities}{' '}
                    locality(ies)
                  </p>
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-900 tabular-nums">
                    {formatCurrency(plan.Price, currencySymbol)}
                  </span>
                  <span className="text-sm font-medium text-slate-500">
                    /{plan.Billing_Cycle === 'Annual' ? 'yr' : plan.Billing_Cycle === 'Quarterly' ? 'qtr' : 'mo'}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Job Commission Rate:</span>
                  <span className="text-blue-700 tabular-nums">{plan.Commission_Pct}% (Min {currencySymbol}{plan.Min_Commission_Fee})</span>
                </div>

                <ul className="space-y-3 text-sm text-slate-600">
                  <li className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Verified Badge &amp; audited KYC directory listing</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Coverage slots: up to {plan.Max_Localities} postal zones</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Real-time local service request lead alerts</span>
                  </li>
                  {plan.Features &&
                    plan.Features.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                </ul>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-100">
                <Button
                  variant={isFeatured ? 'primary' : 'outline'}
                  className="w-full justify-center"
                  onClick={() => onNavigate('/register')}
                >
                  Apply &amp; Select {plan.Name}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* INTERACTIVE COMMISSION CALCULATOR */}
      <Card className="p-6 sm:p-8 bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold">
              <Calculator className="h-3.5 w-3.5" />
              Transparent Commission Calculator
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
              Calculate Your Net Earnings per Completed Job
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Slide to simulate a job amount and see the exact, transparent completed-job commission
              deduction under each subscription tier.
            </p>

            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Select Provider Subscription Plan:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {plans.map((p) => (
                    <button
                      key={p.Plan_ID}
                      type="button"
                      onClick={() => setSelectedPlanId(p.Plan_ID)}
                      className={`px-3 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        selectedPlanId === p.Plan_ID
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-slate-800/80 text-slate-400 hover:text-white border border-slate-700'
                      }`}
                    >
                      {p.Name} ({p.Commission_Pct}%)
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-sm font-semibold mb-1">
                  <span>Verified Job Total:</span>
                  <span className="text-xl font-bold text-blue-400 tabular-nums">
                    {formatCurrency(calcJobAmount, currencySymbol)}
                  </span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="2500"
                  step="10"
                  value={calcJobAmount}
                  onChange={(e) => setCalcJobAmount(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>{currencySymbol}20 min</span>
                  <span>{currencySymbol}1,000</span>
                  <span>{currencySymbol}2,500+</span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 bg-slate-800/80 border border-slate-700/80 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Deterministic Breakdown
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between pb-2 border-b border-slate-700">
                <span className="text-slate-300">Customer Job Total</span>
                <span className="font-semibold text-white tabular-nums">
                  {formatCurrency(calcJobAmount, currencySymbol)}
                </span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-700">
                <span className="text-slate-300">
                  Platform Commission ({commissionPct}%, min {currencySymbol}{minFee})
                </span>
                <span className="font-semibold text-rose-400 tabular-nums">
                  - {formatCurrency(computedCommission, currencySymbol)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-base font-bold text-white">Your Net Payout</span>
                <span className="text-2xl font-extrabold text-emerald-400 tabular-nums">
                  {formatCurrency(netProviderEarnings, currencySymbol)}
                </span>
              </div>
            </div>

            <div className="pt-2 text-xs text-slate-400 leading-relaxed border-t border-slate-700/80">
              Invoiced only after verified customer confirmation. No hidden lead acquisition fees.
            </div>
          </div>
        </div>
      </Card>

      {/* STEP-BY-STEP ONBOARDING WORKFLOW */}
      <div className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            How Provider Onboarding Works
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            From registration to verified lead delivery in 3 straightforward steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="space-y-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-bold text-slate-900">Submit Application &amp; KYC</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Register as a Provider and upload trade certifications or photo ID into our private
              Google Drive vault.
            </p>
          </Card>

          <Card className="space-y-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-bold text-slate-900">Admin Audit &amp; Plan Activation</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              An administrator verifies your trade documents and optional verification call, then
              activates your subscription tier.
            </p>
          </Card>

          <Card className="space-y-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-bold text-slate-900">Receive Direct Job Requests</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Receive notifications for requests in your covered localities, submit quotes, and build
              your verified reviews.
            </p>
          </Card>
        </div>
      </div>

      {/* BILLING FAQS */}
      <Card className="p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-blue-600" />
          <h2 className="text-xl font-bold text-slate-900">Provider Billing FAQs</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {providerFaqs.map((faq, i) => (
            <div key={i} className="space-y-1.5">
              <h3 className="text-sm font-bold text-slate-900">{faq.q}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
