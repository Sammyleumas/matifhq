import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, ArrowLeft, ArrowRight } from 'lucide-react';
import { MatifLogoMark, BrandAvatar } from '../components/brand/MatifLogoMark';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { CURRENCIES, slugifyBrand } from '../lib/currency';
import { useWorkspace } from '../context/WorkspaceContext';
import type { BusinessMode, CurrencyCode } from '../types/matif';

const MODES: { id: BusinessMode; desc: string }[] = [
  { id: 'Product Vendor', desc: 'Sell curated goods, apparel, gadgets, or packaged items through Collection Drops.' },
  { id: 'Service Provider', desc: 'Showcase design, photography, consulting, or project work through Studio Series.' },
  { id: 'Hybrid Brand', desc: 'Manage both physical products and client services from one storefront and billing hub.' },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { completeOnboarding } = useWorkspace();

  const [step, setStep] = useState(1);
  const [brandName, setBrandName] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [mode, setMode] = useState<BusinessMode>('Hybrid Brand');
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoUrl(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleFinish = () => {
    completeOnboarding({
      brandName: brandName.trim() || 'My Brand HQ',
      description,
      logoUrl,
      mode,
      currency,
      bankName,
      accountNumber,
      accountName,
      whatsapp,
    });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="px-5 sm:px-8 h-[72px] flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <MatifLogoMark size={30} />
          <span className="text-lg font-bold tracking-tight">MatifHQ</span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <p className="font-mono text-xs text-ink/60">Step {step} of 3</p>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-xl rounded-2xl bg-surface p-7 sm:p-10">
          {/* Progress Bar */}
          <div className="flex gap-2 mb-8">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`h-1 flex-1 rounded-full transition-colors ${
 idx <= step ? 'bg-violet' : 'bg-ink/12'
}`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Brand Identity</h1>
                  <p className="text-sm text-ink/65 mt-1.5">
                    Add your brand name and optional logo. If skipped, clean initials are generated automatically.
                  </p>
                </div>

                <div className="flex items-center gap-4 pt-1">
                  <BrandAvatar name={brandName || 'My Brand'} logoUrl={logoUrl} size={60} />
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-elevated/75 hover:bg-elevated text-xs font-semibold cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 text-accent" />
                    <span>{logoUrl ? 'Change logo' : 'Upload logo (optional)'}</span>
                    <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
                  </label>
                </div>

                <div>
                  <label htmlFor="ob-name" className="block text-xs font-medium text-ink/70 mb-1.5">
                    Brand name
                  </label>
                  <input
                    id="ob-name"
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="e.g. Zuri Fashion House"
                    className="w-full px-3.5 py-3 rounded-lg bg-canvas text-sm text-ink placeholder:text-ink/35 focus:outline-none"
                  />
                  {brandName && (
                    <p className="mt-1.5 font-mono text-xs text-ink/48">
                      Storefront link: matifhq.com/{slugifyBrand(brandName)}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="ob-desc" className="block text-xs font-medium text-ink/70 mb-1.5">
                    Brand description
                  </label>
                  <textarea
                    id="ob-desc"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What products or services do you offer?"
                    className="w-full px-3.5 py-3 rounded-lg bg-canvas text-sm text-ink placeholder:text-ink/35 focus:outline-none resize-none"
                  />
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold transition-colors"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Business Mode</h1>
                  <p className="text-sm text-ink/65 mt-1.5">
                    Choose how your brand showcases offerings and bills customers.
                  </p>
                </div>

                <div className="space-y-3">
                  {MODES.map((m) => {
                    const selected = mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMode(m.id)}
                        className={`w-full text-left p-4 rounded-xl transition-colors ${
 selected
 ? 'bg-violet/16 text-ink' : 'bg-canvas text-ink/78'
}`}
                      >
                        <p className="font-semibold text-sm">{m.id}</p>
                        <p className="text-xs text-ink/60 mt-1 leading-relaxed">{m.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm text-ink/70 hover:text-ink"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold transition-colors"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-5"
              >
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Business Settings</h1>
                  <p className="text-sm text-ink/65 mt-1.5">
                    Customers transfer funds directly to these details. MatifHQ does not hold customer payments.
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-ink/70 mb-2">Default currency</p>
                  <div className="grid grid-cols-3 gap-2.5">
                    {Object.values(CURRENCIES).map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setCurrency(c.code)}
                        className={`py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors ${
 currency === c.code
 ? 'bg-violet text-on-violet' : 'bg-canvas text-ink/70'
}`}
                      >
                        {c.code} · {c.symbol}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="ob-bank" className="block text-xs font-medium text-ink/70 mb-1.5">
                      Bank name
                    </label>
                    <input
                      id="ob-bank"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="e.g. GTBank, Zenith, Moniepoint"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink placeholder:text-ink/35 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-acct" className="block text-xs font-medium text-ink/70 mb-1.5">
                      Account number
                    </label>
                    <input
                      id="ob-acct"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value)}
                      placeholder="0123456789"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink placeholder:text-ink/35 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="ob-aname" className="block text-xs font-medium text-ink/70 mb-1.5">
                      Account name
                    </label>
                    <input
                      id="ob-aname"
                      value={accountName}
                      onChange={(e) => setAccountName(e.target.value)}
                      placeholder={brandName || 'Registered account name'}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink placeholder:text-ink/35 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-wa" className="block text-xs font-medium text-ink/70 mb-1.5">
                      WhatsApp number
                    </label>
                    <input
                      id="ob-wa"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="2348012345678"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink placeholder:text-ink/35 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm text-ink/70 hover:text-ink"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="px-6 py-3 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold transition-colors"
                  >
                    Launch Brand HQ
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
