import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, ArrowLeft, ArrowRight, X } from 'lucide-react';
import { BrandLogoWithWordmark, BrandAvatar } from '../components/brand/MatifLogoMark';
import { ThemeToggle } from '../components/ui/ThemeToggle';
import { CURRENCIES, slugifyBrand } from '../lib/currency';
import { VENDOR_ACCENT_PRESETS, compressLogoFile } from '../lib/terminology';
import { useWorkspace } from '../context/WorkspaceContext';
import type { BusinessMode, CurrencyCode } from '../types/matif';

const MODES: { id: BusinessMode; subtitle: string; desc: string }[] = [
  {
    id: 'Product Vendor',
    subtitle: 'Product Catalog · Order Invoices',
    desc: 'Sell fashion, gadgets, skincare, food, or packaged goods with delivery fee billing.',
  },
  {
    id: 'Service Provider',
    subtitle: 'Portfolio · Service Quotes',
    desc: 'Showcase design, photography, consulting, or artisan work with deposit requests.',
  },
  {
    id: 'Hybrid Brand',
    subtitle: 'Showcase & Catalog · Both',
    desc: 'Manage both physical products and client services under one shareable link.',
  },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { completeOnboarding, notify, pendingSignup, authUser } = useWorkspace();

  const initialMeta = (authUser?.user_metadata || {}) as Record<string, unknown>;
  const initialMode = (pendingSignup?.mode || initialMeta.business_mode || 'Hybrid Brand') as BusinessMode;

  const [step, setStep] = useState(1);
  const [mode, setMode] = useState<BusinessMode>(initialMode);
  const [brandName, setBrandName] = useState(pendingSignup?.fullName || '');
  const [customSlug, setCustomSlug] = useState('');
  const [description, setDescription] = useState('');
  const [email, setEmail] = useState(authUser?.email || pendingSignup?.email || '');
  const [location, setLocation] = useState('');
  const [logoUrl, setLogoUrl] = useState(
    String(initialMeta.avatar_url || initialMeta.picture || ''),
  );
  const [accentColor, setAccentColor] = useState('#6255CB');
  const [currency, setCurrency] = useState<CurrencyCode>('NGN');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressLogoFile(file, 300);
      setLogoUrl(compressed);
      notify('Logo optimized & attached');
    } catch {
      notify('Could not process that image file', 'warning');
    }
  };

  const resolvedSlug = slugifyBrand(customSlug || brandName || 'yourbrand');

  const handleFinish = () => {
    completeOnboarding({
      brandName: brandName.trim() || 'My Brand HQ',
      slug: resolvedSlug,
      description,
      email,
      location,
      logoUrl,
      accentColor,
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
      <header className="px-5 sm:px-8 h-[76px] flex items-center justify-between">
        <Link to="/" className="inline-flex items-center">
          <BrandLogoWithWordmark size={34} />
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <p className="font-mono text-xs text-ink/60 hidden sm:block">Step {step} of 3</p>
          <BrandAvatar
            name={brandName || email || 'My Brand'}
            logoUrl={logoUrl}
            accentColor={accentColor}
            size={36}
          />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-10">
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
                  <h1 className="text-2xl font-bold tracking-tight">Select Business Type</h1>
                  <p className="text-sm text-ink/65 mt-1.5">
                    MatifHQ automatically adapts terminology across your dashboard, showcase, and invoices.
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
                          selected ? 'bg-violet/16 text-ink' : 'bg-canvas text-ink/78 hover:bg-elevated/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-sm">{m.id}</p>
                          <span className="text-[11px] font-mono text-accent">{m.subtitle}</span>
                        </div>
                        <p className="text-xs text-ink/60 mt-1.5 leading-relaxed">{m.desc}</p>
                      </button>
                    );
                  })}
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
                  <h1 className="text-2xl font-bold tracking-tight">Brand Identity</h1>
                  <p className="text-sm text-ink/65 mt-1.5">
                    Upload your logo (optional) and pick an accent color for your public storefront and invoices.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <BrandAvatar
                    name={brandName || 'My Brand'}
                    logoUrl={logoUrl}
                    accentColor={accentColor}
                    size={62}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-elevated/75 hover:bg-elevated text-xs font-semibold cursor-pointer transition-colors">
                      <Upload className="w-4 h-4 text-accent" />
                      <span>{logoUrl ? 'Replace logo' : 'Upload Brand Logo (Optional)'}</span>
                      <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
                    </label>
                    {logoUrl && (
                      <button
                        type="button"
                        onClick={() => setLogoUrl('')}
                        className="inline-flex items-center gap-1 px-3 py-2.5 rounded-lg bg-canvas text-xs text-ink/70 hover:text-danger"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Remove (Use Initials)</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="ob-name" className="block text-xs font-medium text-ink/70 mb-1.5">
                      Brand name
                    </label>
                    <input
                      id="ob-name"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="e.g. Zuri Fashion House"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink placeholder:text-ink/35 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-slug" className="block text-xs font-medium text-ink/70 mb-1.5">
                      Storefront slug
                    </label>
                    <input
                      id="ob-slug"
                      value={customSlug}
                      onChange={(e) => setCustomSlug(slugifyBrand(e.target.value))}
                      placeholder={slugifyBrand(brandName || 'yourbrand')}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink placeholder:text-ink/35 focus:outline-none"
                    />
                  </div>
                </div>
                <p className="font-mono text-xs text-ink/50 -mt-2">
                  Link: matifhq.com/store/{resolvedSlug}
                </p>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="ob-email" className="block text-xs font-medium text-ink/70 mb-1.5">
                      Business email
                    </label>
                    <input
                      id="ob-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="hello@yourbrand.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink placeholder:text-ink/35 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ob-loc" className="block text-xs font-medium text-ink/70 mb-1.5">
                      City / Location
                    </label>
                    <input
                      id="ob-loc"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Lagos, Nigeria"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink placeholder:text-ink/35 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ob-desc" className="block text-xs font-medium text-ink/70 mb-1.5">
                    Short bio
                  </label>
                  <textarea
                    id="ob-desc"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What products or services do you offer?"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink placeholder:text-ink/35 focus:outline-none resize-none"
                  />
                </div>

                <div>
                  <p className="text-xs font-medium text-ink/70 mb-2">
                    Storefront & Invoice Accent Color
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {VENDOR_ACCENT_PRESETS.map((preset) => (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => setAccentColor(preset.hex)}
                        aria-label={preset.name}
                        title={preset.name}
                        className={`w-9 h-9 rounded-full transition-transform ${
                          accentColor.toLowerCase() === preset.hex.toLowerCase()
                            ? 'scale-110 ring-2 ring-offset-2 ring-offset-surface ring-ink/50'
                            : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      />
                    ))}
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-canvas text-xs font-mono text-ink/75 cursor-pointer">
                      <span>Custom</span>
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="w-5 h-5 rounded cursor-pointer bg-transparent"
                      />
                    </label>
                  </div>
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
                  <h1 className="text-2xl font-bold tracking-tight">Bank Payment Details</h1>
                  <p className="text-sm text-ink/65 mt-1.5">
                    Clients transfer directly to your bank account. MatifHQ does not hold customer funds.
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
                          currency === c.code ? 'bg-violet text-on-violet' : 'bg-canvas text-ink/70'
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
