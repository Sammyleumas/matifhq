import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  Layers,
  FileText,
  Wallet,
  Star,
  Store,
  Plus,
  Download,
  Share2,
  Eye,
  Settings,
  LogOut,
  Sparkles,
  Upload,
  Trash2,
  Shield,
  MessageCircle,
  Copy,
  Check,
  X,
  Menu,
  ChevronRight,
  Image as ImageIcon,
  Briefcase,
  Package,
  CreditCard,
} from 'lucide-react';

const CURRENCIES = {
  NGN: { code: 'NGN', symbol: '₦', label: 'Naira (₦)' },
  USD: { code: 'USD', symbol: '$', label: 'Dollar ($)' },
  GBP: { code: 'GBP', symbol: '£', label: 'Pound (£)' },
};

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
];

const DEMO_WORKSPACE = {
  id: 'ws_matif_demo',
  brandName: 'Matif Creative Studio',
  slug: 'matifcreative',
  email: 'hello@matifstudio.com',
  mode: 'Hybrid Brand',
  currency: 'NGN',
  accentColor: '#2563EB',
  tagline: 'Brand identity, motion graphics, and digital creative direction for modern businesses.',
  whatsapp: '2348000000000',
  logoUrl: '',
  bankName: 'GTBank',
  accountNumber: '0123456789',
  accountName: 'Matif Creative Studio',
  showcases: [
    {
      id: 'sc_1',
      type: 'Studio Series',
      title: 'Lagos Fintech Visual Identity',
      collection: 'Brand Design',
      price: 185000,
      description: 'Complete logo suite, color architecture, social launch kit, and motion bumper.',
      images: [SAMPLE_IMAGES[0], SAMPLE_IMAGES[1]],
    },
    {
      id: 'sc_2',
      type: 'Collection Drop',
      title: 'Minimalist Studio Wristwatch',
      collection: 'December Drop',
      price: 65000,
      description: 'Matte steel casing with Italian leather strap and presentation box.',
      images: [SAMPLE_IMAGES[2]],
    },
    {
      id: 'sc_3',
      type: 'Collection Drop',
      title: 'Crimson Runner Edition',
      collection: 'December Drop',
      price: 92000,
      description: 'Lightweight knitted upper built for daily comfort and sharp street style.',
      images: [SAMPLE_IMAGES[3]],
    },
  ],
  invoices: [
    {
      id: 'INV 0042',
      clientName: 'Amina Bello Ventures',
      clientPhone: '2348012345678',
      date: '23 Dec 2026',
      status: 'PAID',
      deliveryFee: 0,
      depositPaid: 185000,
      items: [
        { name: 'Lagos Fintech Visual Identity', qty: 1, price: 185000 },
      ],
    },
    {
      id: 'INV 0043',
      clientName: 'Tunde Apparel Lagos',
      clientPhone: '2348098765432',
      date: '22 Dec 2026',
      status: 'PENDING',
      deliveryFee: 5000,
      depositPaid: 0,
      items: [
        { name: 'Minimalist Studio Wristwatch', qty: 1, price: 65000 },
      ],
    },
  ],
};

function formatMoney(amount, currencyCode = 'NGN') {
  const cur = CURRENCIES[currencyCode] || CURRENCIES.NGN;
  const num = Number(amount || 0);
  return `${cur.symbol}${num.toLocaleString('en-US')}`;
}

function getInvoiceTotal(inv) {
  const sub = (inv.items || []).reduce((acc, it) => acc + Number(it.qty || 1) * Number(it.price || 0), 0);
  return sub + Number(inv.deliveryFee || 0);
}

function MatifLogoMark({ size = 34, darkBg = false }) {
  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-xl flex items-center justify-center font-extrabold tracking-tight shadow-sm ${
        darkBg ? 'bg-white text-[#0F295C]' : 'bg-[#0F295C] text-white'
      }`}
    >
      <svg viewBox="0 0 36 36" className="w-5 h-5" fill="none">
        <path
          d="M6 26V11.5C6 9.8 7.8 8.8 9.2 9.7L18 15.5L26.8 9.7C28.2 8.8 30 9.8 30 11.5V26"
          stroke={darkBg ? '#0F295C' : '#FFFFFF'}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="24.5" r="2.6" fill="#2563EB" />
      </svg>
    </div>
  );
}

function renderReceiptToCanvas(invoice, workspace) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1480;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Top Header Band
  ctx.fillStyle = '#0F295C';
  ctx.fillRect(0, 0, canvas.width, 280);

  // Accent Strip
  ctx.fillStyle = workspace.accentColor || '#2563EB';
  ctx.fillRect(0, 280, canvas.width, 12);

  // Brand Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 50px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(workspace.brandName || 'MatifHQ Brand', 72, 120);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`matifhq.com/${workspace.slug || 'brand'}`, 72, 168);

  // Document Type Badge
  const isPaid = invoice.status === 'PAID';
  const badgeText = isPaid ? 'OFFICIAL PAID RECEIPT' : 'BRANDED INVOICE';
  ctx.fillStyle = isPaid ? '#10B981' : '#D99B06';
  ctx.fillRect(72, 200, 380, 48);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(badgeText, 92, 232);

  // Invoice Meta Right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText(invoice.id, 1008, 120);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(invoice.date, 1008, 162);
  ctx.textAlign = 'left';

  // Client Section
  ctx.fillStyle = '#64748B';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('BILLED TO', 72, 365);

  ctx.fillStyle = '#0F295C';
  ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(invoice.clientName || 'Valued Client', 72, 415);

  // Table Header
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(72, 470, 936, 68);
  ctx.fillStyle = '#475569';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('ITEM DESCRIPTION', 96, 512);
  ctx.fillText('QTY', 680, 512);
  ctx.textAlign = 'right';
  ctx.fillText('AMOUNT', 984, 512);
  ctx.textAlign = 'left';

  // Items
  let y = 590;
  (invoice.items || []).forEach((item) => {
    const lineTotal = Number(item.qty || 1) * Number(item.price || 0);
    ctx.fillStyle = '#0F295C';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(item.name, 96, y);
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillText(String(item.qty || 1), 690, y);
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(lineTotal, workspace.currency), 984, y);
    ctx.textAlign = 'left';

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(72, y + 28);
    ctx.lineTo(1008, y + 28);
    ctx.stroke();
    y += 88;
  });

  if (Number(invoice.deliveryFee || 0) > 0) {
    ctx.fillStyle = '#475569';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Delivery Fee', 96, y);
    ctx.textAlign = 'right';
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillText(formatMoney(invoice.deliveryFee, workspace.currency), 984, y);
    ctx.textAlign = 'left';
    y += 76;
  }

  // Total Box
  const total = getInvoiceTotal(invoice);
  const boxY = Math.max(y + 20, 880);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(72, boxY, 936, 130);
  ctx.fillStyle = '#0F295C';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TOTAL AMOUNT', 104, boxY + 76);
  ctx.textAlign = 'right';
  ctx.fillStyle = isPaid ? '#10B981' : '#2563EB';
  ctx.font = '800 48px "JetBrains Mono", monospace';
  ctx.fillText(formatMoney(total, workspace.currency), 976, boxY + 80);
  ctx.textAlign = 'left';

  // Paid Stamp
  if (isPaid) {
    ctx.save();
    ctx.translate(780, boxY - 60);
    ctx.rotate(-0.18);
    ctx.strokeStyle = '#10B981';
    ctx.lineWidth = 8;
    ctx.strokeRect(-140, -45, 280, 90);
    ctx.fillStyle = '#10B981';
    ctx.font = '800 40px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAID FULL', 0, 14);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  // Bank Transfer Details
  const bankY = boxY + 185;
  ctx.fillStyle = '#64748B';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('DIRECT BANK PAYMENT DETAILS', 72, bankY);

  ctx.fillStyle = '#0F295C';
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${workspace.bankName || 'Bank'}  •  ${workspace.accountNumber || '0000000000'}`, 72, bankY + 48);
  ctx.fillStyle = '#475569';
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Account Name: ${workspace.accountName || workspace.brandName}`, 72, bankY + 90);

  // Footer
  ctx.fillStyle = '#0F295C';
  ctx.fillRect(0, 1380, canvas.width, 100);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Powered by MatifHQ  •  A product of Matif Creative Studio', 72, 1440);

  return canvas.toDataURL('image/png');
}

export default function App() {
  const [view, setView] = useState('landing'); // landing | auth | onboarding | dashboard | storefront | founder
  const [dashTab, setDashTab] = useState('overview'); // overview | showcases | invoices | settings
  const [mobileMenu, setMobileMenu] = useState(false);
  const [heroDemoMode, setHeroDemoMode] = useState('service'); // service | product
  const [workspace, setWorkspace] = useState(() => {
    try {
      const saved = localStorage.getItem('matifhq_workspace_v1');
      return saved ? JSON.parse(saved) : DEMO_WORKSPACE;
    } catch {
      return DEMO_WORKSPACE;
    }
  });

  // Onboarding State
  const [onboardStep, setOnboardStep] = useState(1);
  const [newBrand, setNewBrand] = useState({
    brandName: '',
    mode: 'Hybrid Brand',
    currency: 'NGN',
    bankName: '',
    accountNumber: '',
    accountName: '',
    logoUrl: '',
  });

  // Modals & Interactive States
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchType, setBatchType] = useState('Studio Series');
  const [batchTitle, setBatchTitle] = useState('');
  const [batchCollection, setBatchCollection] = useState('');
  const [batchPrice, setBatchPrice] = useState('');
  const [batchDesc, setBatchDesc] = useState('');
  const [batchImages, setBatchImages] = useState([]);

  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [invDraft, setInvDraft] = useState({
    clientName: '',
    clientPhone: '',
    itemName: '',
    qty: 1,
    price: '',
    deliveryFee: 0,
  });

  const [activeReceipt, setActiveReceipt] = useState(null);
  const [receiptPngUrl, setReceiptPngUrl] = useState('');
  const [activeProjectModal, setActiveProjectModal] = useState(null);
  const [copiedSlug, setCopiedSlug] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Founder Portal
  const [founderClicks, setFounderClicks] = useState(0);
  const [founderPinInput, setFounderPinInput] = useState('');
  const [founderUnlocked, setFounderUnlocked] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('matifhq_workspace_v1', JSON.stringify(workspace));
    } catch {
      // ignore storage quota errors
    }
  }, [workspace]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        setView('founder');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3200);
  };

  const handleFooterCreditClick = () => {
    const next = founderClicks + 1;
    setFounderClicks(next);
    if (next >= 3) {
      setFounderClicks(0);
      setView('founder');
    }
  };

  const handleGoogleDemoLogin = () => {
    setWorkspace(DEMO_WORKSPACE);
    setView('dashboard');
    setDashTab('overview');
    triggerToast('Signed in to Matif Creative Studio HQ');
  };

  const handleGoogleFreshStart = () => {
    setOnboardStep(1);
    setNewBrand({
      brandName: '',
      mode: 'Hybrid Brand',
      currency: 'NGN',
      bankName: '',
      accountNumber: '',
      accountName: '',
      logoUrl: '',
    });
    setView('onboarding');
  };

  const completeOnboarding = () => {
    const name = newBrand.brandName.trim() || 'My Brand Studio';
    const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '') || 'mybrand';
    setWorkspace({
      id: `ws_${Date.now()}`,
      brandName: name,
      slug,
      email: `hello@${slug}.com`,
      mode: newBrand.mode,
      currency: newBrand.currency,
      accentColor: '#2563EB',
      tagline: 'Official portfolio, catalog, and billing headquarters.',
      whatsapp: '2348000000000',
      logoUrl: newBrand.logoUrl,
      bankName: newBrand.bankName || 'GTBank',
      accountNumber: newBrand.accountNumber || '0123456789',
      accountName: newBrand.accountName || name,
      showcases: [],
      invoices: [],
    });
    setView('dashboard');
    setDashTab('overview');
    triggerToast('Your Brand HQ is live and ready');
  };

  const handleLogoUpload = (e, target = 'onboarding') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (target === 'onboarding') {
        setNewBrand((prev) => ({ ...prev, logoUrl: reader.result }));
      } else {
        setWorkspace((prev) => ({ ...prev, logoUrl: reader.result }));
        triggerToast('Brand logo updated');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBatchFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setBatchImages((prev) => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const publishBatchUpload = () => {
    if (!batchTitle.trim()) {
      triggerToast('Add a title before publishing');
      return;
    }
    const imgs = batchImages.length ? batchImages : [SAMPLE_IMAGES[0]];
    if (batchType === 'Collection Drop' && imgs.length > 1) {
      const created = imgs.map((img, idx) => ({
        id: `sc_${Date.now()}_${idx}`,
        type: 'Collection Drop',
        title: `${batchTitle.trim()} ${idx + 1}`,
        collection: batchCollection.trim() || 'New Collection',
        price: Number(batchPrice || 0),
        description: batchDesc.trim() || 'Available for direct WhatsApp order and instant invoicing.',
        images: [img],
      }));
      setWorkspace((prev) => ({ ...prev, showcases: [...created, ...prev.showcases] }));
      triggerToast(`Published ${created.length} items in Collection Drop`);
    } else {
      const newItem = {
        id: `sc_${Date.now()}`,
        type: batchType,
        title: batchTitle.trim(),
        collection: batchCollection.trim() || (batchType === 'Studio Series' ? 'Portfolio' : 'Catalog'),
        price: Number(batchPrice || 0),
        description: batchDesc.trim() || 'Curated project showcase published on MatifHQ.',
        images: imgs,
      };
      setWorkspace((prev) => ({ ...prev, showcases: [newItem, ...prev.showcases] }));
      triggerToast(`${batchType} published to your storefront`);
    }
    setShowBatchModal(false);
    setBatchTitle('');
    setBatchCollection('');
    setBatchPrice('');
    setBatchDesc('');
    setBatchImages([]);
  };

  const startBillFromShowcase = (item) => {
    setInvDraft({
      clientName: '',
      clientPhone: '',
      itemName: item.title,
      qty: 1,
      price: item.price,
      deliveryFee: 0,
    });
    setShowInvoiceModal(true);
  };

  const createInvoice = () => {
    if (!invDraft.clientName.trim() || !invDraft.itemName.trim()) {
      triggerToast('Enter client name and item description');
      return;
    }
    const nextNum = 44 + workspace.invoices.length;
    const newInv = {
      id: `INV 00${nextNum}`,
      clientName: invDraft.clientName.trim(),
      clientPhone: invDraft.clientPhone.trim(),
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'PENDING',
      deliveryFee: Number(invDraft.deliveryFee || 0),
      depositPaid: 0,
      items: [
        { name: invDraft.itemName.trim(), qty: Number(invDraft.qty || 1), price: Number(invDraft.price || 0) },
      ],
    };
    setWorkspace((prev) => ({ ...prev, invoices: [newInv, ...prev.invoices] }));
    setShowInvoiceModal(false);
    setDashTab('invoices');
    openReceiptPreview(newInv);
    triggerToast(`${newInv.id} created`);
  };

  const toggleInvoiceStatus = (invId) => {
    const updatedList = workspace.invoices.map((inv) => {
      if (inv.id !== invId) return inv;
      const nextStatus = inv.status === 'PAID' ? 'PENDING' : 'PAID';
      return { ...inv, status: nextStatus };
    });
    setWorkspace((prev) => ({ ...prev, invoices: updatedList }));
    const updatedInv = updatedList.find((i) => i.id === invId);
    if (activeReceipt && activeReceipt.id === invId && updatedInv) {
      setActiveReceipt(updatedInv);
      setReceiptPngUrl(renderReceiptToCanvas(updatedInv, workspace));
    }
    triggerToast(updatedInv?.status === 'PAID' ? 'Converted to Official Paid Receipt' : 'Marked as Pending Invoice');
  };

  const openReceiptPreview = (inv) => {
    setActiveReceipt(inv);
    const png = renderReceiptToCanvas(inv, workspace);
    setReceiptPngUrl(png);
  };

  const downloadReceiptPng = () => {
    if (!receiptPngUrl || !activeReceipt) return;
    const a = document.createElement('a');
    a.href = receiptPngUrl;
    a.download = `${activeReceipt.id.replace(/\s+/g, '_')}_${workspace.slug}.png`;
    a.click();
    triggerToast('High resolution PNG saved');
  };

  const shareReceiptWhatsApp = async () => {
    if (!activeReceipt || !receiptPngUrl) return;
    const total = formatMoney(getInvoiceTotal(activeReceipt), workspace.currency);
    const docLabel = activeReceipt.status === 'PAID' ? 'Official Paid Receipt' : 'Invoice';
    const text = `Hello ${activeReceipt.clientName}, here is your ${docLabel} (${activeReceipt.id}) from ${workspace.brandName} for ${total}. Bank: ${workspace.bankName} ${workspace.accountNumber} (${workspace.accountName}).`;

    try {
      const res = await fetch(receiptPngUrl);
      const blob = await res.blob();
      const file = new File([blob], `${activeReceipt.id.replace(/\s+/g, '_')}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: `${workspace.brandName} ${docLabel}`, text });
        return;
      }
    } catch {
      // fallback below
    }
    downloadReceiptPng();
    window.open(`https://wa.me/${activeReceipt.clientPhone || ''}?text=${encodeURIComponent(text)}`, '_blank');
  };

  // Metrics
  const totalBilled = workspace.invoices.reduce((acc, inv) => acc + getInvoiceTotal(inv), 0);
  const totalCollected = workspace.invoices
    .filter((i) => i.status === 'PAID')
    .reduce((acc, inv) => acc + getInvoiceTotal(inv), 0);
  const totalPending = totalBilled - totalCollected;

  const initials = (workspace.brandName || 'MH')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-white text-[#0F295C] font-sans">
      {/* Global Toast */}
      {toastMsg && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#0F295C] text-white px-5 py-3 rounded-full shadow-xl text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* ===================== LANDING PAGE ===================== */}
      {view === 'landing' && (
        <div>
          {/* Sticky White Navbar */}
          <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
            <div className="max-w-6xl mx-auto px-5 h-20 flex items-center justify-between">
              <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2.5">
                <MatifLogoMark size={38} />
                <div className="text-left">
                  <span className="font-extrabold text-xl tracking-tight text-[#0F295C] block leading-none">
                    MatifHQ
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">Brand Headquarters</span>
                </div>
              </button>

              <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
                <a href="#features" className="hover:text-[#0F295C] transition">Features</a>
                <a href="#interactive" className="hover:text-[#0F295C] transition">Live Preview</a>
                <a href="#brands" className="hover:text-[#0F295C] transition">Who It Serves</a>
              </nav>

              <div className="hidden md:flex items-center gap-3">
                <button
                  onClick={() => setView('auth')}
                  className="px-5 py-2.5 rounded-xl border border-[#0F295C]/20 text-sm font-bold text-[#0F295C] hover:bg-slate-50 transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => setView('auth')}
                  className="px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-bold shadow-sm hover:bg-blue-700 transition"
                >
                  Get Started Free
                </button>
              </div>

              <button
                onClick={() => setMobileMenu(!mobileMenu)}
                className="md:hidden p-2 rounded-xl border border-slate-200 text-[#0F295C]"
                aria-label="Toggle Menu"
              >
                {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            {mobileMenu && (
              <div className="md:hidden bg-white border-b border-slate-100 px-5 pb-5 space-y-3">
                <a href="#features" onClick={() => setMobileMenu(false)} className="block py-2 font-semibold text-slate-700">Features</a>
                <a href="#interactive" onClick={() => setMobileMenu(false)} className="block py-2 font-semibold text-slate-700">Live Preview</a>
                <a href="#brands" onClick={() => setMobileMenu(false)} className="block py-2 font-semibold text-slate-700">Who It Serves</a>
                <div className="pt-2 flex flex-col gap-2">
                  <button onClick={() => { setMobileMenu(false); setView('auth'); }} className="w-full py-3 rounded-xl border border-[#0F295C]/20 font-bold text-[#0F295C]">
                    Sign In
                  </button>
                  <button onClick={() => { setMobileMenu(false); setView('auth'); }} className="w-full py-3 rounded-xl bg-[#2563EB] text-white font-bold">
                    Get Started Free
                  </button>
                </div>
              </div>
            )}
          </header>

          {/* Hero Section */}
          <section className="bg-gradient-to-b from-[#F8FAFC] to-white pt-12 pb-20 px-5">
            <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold mb-6">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Built for Modern Online Brands</span>
                </div>

                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0F295C] leading-[1.12]">
                  Look Credible Online.{' '}
                  <span className="text-[#D99B06]">Bill Clients in Seconds</span>
                </h1>

                <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                  MatifHQ unites your visual portfolio or product catalog with instant branded invoices and crisp WhatsApp receipts. Start with ₦0 platform fees.
                </p>

                <ul className="mt-7 space-y-3.5">
                  {[
                    'Batch Portfolio & Product Drops uploaded in seconds',
                    'One tap conversion from Invoice to Official Paid Receipt',
                    'Direct bank transfer payouts with zero middleman deductions',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm sm:text-base font-semibold text-[#0F295C]">
                      <CheckCircle2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-9 flex flex-col sm:flex-row gap-3.5">
                  <button
                    onClick={() => setView('auth')}
                    className="px-7 py-4 rounded-xl bg-[#2563EB] text-white font-bold text-base shadow-md shadow-blue-600/20 hover:bg-blue-700 transition flex items-center justify-center gap-2"
                  >
                    <span>Create Free Brand HQ</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleGoogleDemoLogin}
                    className="px-7 py-4 rounded-xl bg-white border-2 border-[#0F295C]/15 text-[#0F295C] font-bold text-base hover:bg-slate-50 transition"
                  >
                    Explore Live Demo
                  </button>
                </div>
              </div>

              {/* Hero Visual Showcase with Floating Paid Receipt */}
              <div className="relative">
                <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-100 bg-white">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1000&q=85"
                    alt="Creative brand owner working on laptop"
                    className="w-full h-[380px] sm:h-[440px] object-cover"
                  />
                </div>

                {/* Floating Receipt Badge */}
                <div className="animate-float-slow absolute -bottom-6 left-4 right-4 sm:left-8 sm:right-auto sm:w-80 bg-white rounded-2xl p-4 shadow-xl border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-[#10B981] text-[11px] font-mono font-bold">
                      OFFICIAL PAID RECEIPT
                    </span>
                    <span className="font-mono text-xs text-slate-400 font-semibold">INV 0042</span>
                  </div>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Amina Bello Ventures</p>
                      <p className="text-sm font-bold text-[#0F295C]">Brand Identity Package</p>
                    </div>
                    <p className="font-mono text-lg font-extrabold text-[#10B981]">₦185,000</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4 Spacious Feature & Rating Cards */}
          <section id="features" className="py-20 px-5 bg-[#F8FAFC]">
            <div className="max-w-6xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#2563EB]">
                  Built For Speed And Trust
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0F295C]">
                  Everything Your Brand Needs In One Clean Link
                </h2>
                <p className="mt-3 text-slate-600">
                  Present your work professionally, raise error free bills in seconds, and track every naira collected.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-2xl p-7 border border-slate-100 shadow-sm hover:shadow-md transition">
                  <div className="w-12 h-12 rounded-xl bg-[#0F295C] text-white flex items-center justify-center mb-5">
                    <Layers className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0F295C]">Studio Series & Drops</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Upload multiple project slides or a whole clothing collection in one clean batch without repetitive forms.
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-7 border border-slate-100 shadow-sm hover:shadow-md transition">
                  <div className="w-12 h-12 rounded-xl bg-[#2563EB] text-white flex items-center justify-center mb-5">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0F295C]">One Tap Invoicing</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Select any catalog item or service package to generate a crisp invoice complete with your bank details.
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-7 border border-slate-100 shadow-sm hover:shadow-md transition">
                  <div className="w-12 h-12 rounded-xl bg-[#0F295C] text-white flex items-center justify-center mb-5">
                    <Wallet className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-extrabold text-[#0F295C]">Direct Bank Payouts</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    Clients transfer straight to your bank account. Flip invoices to stamped WhatsApp receipts in one tap.
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-7 border border-slate-100 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1 text-[#D99B06] mb-4">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm font-bold text-[#0F295C]">Trusted Workflow</p>
                    <p className="mt-2 text-4xl font-extrabold text-[#0F295C] font-mono">4.9 rating</p>
                  </div>
                  <p className="mt-3 text-xs font-medium text-slate-500">
                    Built for independent Nigerian vendors, designers, and growing creative studios.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Live Receipt Preview */}
          <section id="interactive" className="py-20 px-5 bg-white">
            <div className="max-w-5xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-10">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#2563EB]">
                  Interactive Preview
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0F295C]">
                  From Showcase Card To Official Receipt
                </h2>
                <div className="mt-6 inline-flex p-1.5 bg-[#F8FAFC] rounded-xl border border-slate-200">
                  <button
                    onClick={() => setHeroDemoMode('service')}
                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition ${
                      heroDemoMode === 'service' ? 'bg-[#0F295C] text-white shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Service Studio
                  </button>
                  <button
                    onClick={() => setHeroDemoMode('product')}
                    className={`px-5 py-2.5 rounded-lg text-sm font-bold transition ${
                      heroDemoMode === 'product' ? 'bg-[#0F295C] text-white shadow-sm' : 'text-slate-600'
                    }`}
                  >
                    Product Brand
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 items-stretch">
                <div className="rounded-3xl border border-slate-200 p-6 bg-[#F8FAFC] flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#0F295C]">
                        {heroDemoMode === 'service' ? 'Studio Series • 4 Slides' : 'Collection Drop • In Stock'}
                      </span>
                      <span className="font-mono text-sm font-bold text-[#2563EB]">
                        {heroDemoMode === 'service' ? '₦185,000' : '₦65,000'}
                      </span>
                    </div>
                    <img
                      src={heroDemoMode === 'service' ? SAMPLE_IMAGES[0] : SAMPLE_IMAGES[2]}
                      alt="Showcase preview"
                      className="w-full h-52 object-cover rounded-2xl mb-4"
                    />
                    <h3 className="text-xl font-extrabold text-[#0F295C]">
                      {heroDemoMode === 'service' ? 'Lagos Fintech Visual Identity' : 'Minimalist Studio Wristwatch'}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {heroDemoMode === 'service'
                        ? 'Full logo suite, typography guide, and social media launch templates.'
                        : 'Matte steel finish with nationwide express dispatch available.'}
                    </p>
                  </div>
                  <button
                    onClick={handleGoogleDemoLogin}
                    className="mt-6 w-full py-3.5 rounded-xl bg-[#0F295C] text-white font-bold text-sm hover:bg-slate-900 transition"
                  >
                    Try Creating This Invoice Live
                  </button>
                </div>

                <div className="rounded-3xl border-2 border-[#0F295C]/10 p-6 bg-white shadow-lg flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                      <div>
                        <p className="font-extrabold text-lg text-[#0F295C]">Matif Creative Studio</p>
                        <p className="text-xs text-slate-500">matifhq.com/matifcreative</p>
                      </div>
                      <span className="px-3 py-1 rounded-lg bg-emerald-50 text-[#10B981] font-mono text-xs font-bold">
                        PAID RECEIPT
                      </span>
                    </div>

                    <div className="py-5 space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Item</span>
                        <span className="font-bold text-[#0F295C]">
                          {heroDemoMode === 'service' ? 'Visual Identity Suite' : 'Studio Wristwatch x1'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">
                          {heroDemoMode === 'service' ? 'Deposit Settled' : 'Delivery Fee'}
                        </span>
                        <span className="font-mono font-semibold text-[#0F295C]">
                          {heroDemoMode === 'service' ? '100%' : '₦5,000'}
                        </span>
                      </div>
                      <div className="pt-3 border-t border-slate-100 flex justify-between items-center">
                        <span className="font-bold text-[#0F295C]">Total Verified</span>
                        <span className="font-mono text-2xl font-extrabold text-[#10B981]">
                          {heroDemoMode === 'service' ? '₦185,000' : '₦70,000'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#F8FAFC] p-4 border border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] font-mono font-bold text-slate-400">DIRECT BANK TRANSFER</p>
                      <p className="text-sm font-bold text-[#0F295C]">GTBank • 0123456789</p>
                    </div>
                    <span className="text-xs font-bold text-[#2563EB]">WhatsApp Ready</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 3 Visual Brand Cards */}
          <section id="brands" className="py-20 px-5 bg-[#F8FAFC]">
            <div className="max-w-6xl mx-auto">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#2563EB]">
                  Tailored Modes
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0F295C]">
                  One Headquarters. Every Online Business
                </h2>
              </div>

              <div className="grid md:grid-cols-3 gap-7">
                {[
                  {
                    title: 'Product Vendors',
                    desc: 'Upload full fashion or gadget drops in batches and add delivery fees to every order invoice.',
                    img: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=900&q=80',
                  },
                  {
                    title: 'Service Providers',
                    desc: 'Present clean multi slide case studies for design, video, or consulting and bill with clear quotes.',
                    img: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=900&q=80',
                  },
                  {
                    title: 'Hybrid Brands',
                    desc: 'Manage physical products and creative services inside one unified storefront and revenue tracker.',
                    img: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=80',
                  },
                ].map((card) => (
                  <div key={card.title} className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm flex flex-col">
                    <img src={card.img} alt={card.title} className="w-full h-52 object-cover" />
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-xl font-extrabold text-[#0F295C]">{card.title}</h3>
                        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                      </div>
                      <button
                        onClick={() => setView('auth')}
                        className="mt-6 w-fit px-5 py-2.5 rounded-xl bg-[#10B981] text-white text-sm font-bold hover:bg-emerald-600 transition"
                      >
                        Start Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Authoritative Deep Navy Footer + Emerald Bottom Bar */}
          <footer className="bg-[#0F295C] text-white">
            <div className="max-w-6xl mx-auto px-5 py-16 grid md:grid-cols-3 gap-10">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <MatifLogoMark size={40} darkBg />
                  <span className="text-2xl font-extrabold tracking-tight">MatifHQ</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed max-w-xs">
                  Equipping independent brand owners, product vendors, and creative studios with premium storefronts and instant invoicing.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-base mb-4">Platform</h4>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li>
                    <button onClick={() => setView('auth')} className="hover:text-white transition">
                      Create Free Account
                    </button>
                  </li>
                  <li>
                    <button onClick={handleGoogleDemoLogin} className="hover:text-white transition">
                      Explore Demo Workspace
                    </button>
                  </li>
                  <li>
                    <a href="#features" className="hover:text-white transition">
                      Batch Showcases
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-base mb-4">Support</h4>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li>hello@matifhq.com</li>
                  <li>Lagos & Ibadan, Nigeria</li>
                  <li>Mon to Sat • 9am to 6pm WAT</li>
                </ul>
              </div>
            </div>

            <div className="bg-[#10B981] text-[#0F295C] py-5 px-5">
              <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm font-bold">
                <button
                  onClick={handleFooterCreditClick}
                  className="text-left hover:underline cursor-pointer"
                >
                  2026 © MatifHQ • A product of Matif Creative Studio
                </button>
                <div className="flex items-center gap-5">
                  <button onClick={() => setView('auth')}>Sign In</button>
                  <span>|</span>
                  <button onClick={handleGoogleDemoLogin}>Live Demo</button>
                </div>
              </div>
            </div>
          </footer>

          {/* Floating WhatsApp Support Button */}
          <a
            href="https://wa.me/2348000000000?text=Hello%20MatifHQ%20Team"
            target="_blank"
            rel="noreferrer"
            aria-label="Chat on WhatsApp"
            className="fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-[#25D366] text-white shadow-xl flex items-center justify-center hover:scale-105 transition"
          >
            <MessageCircle className="w-7 h-7" />
          </a>
        </div>
      )}

      {/* ===================== FRICTIONLESS GOOGLE SIGN IN ===================== */}
      {view === 'auth' && (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-5 py-10">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
            <button onClick={() => setView('landing')} className="flex items-center gap-2.5 mb-8">
              <MatifLogoMark size={36} />
              <span className="font-extrabold text-xl text-[#0F295C]">MatifHQ</span>
            </button>

            <h1 className="text-2xl font-extrabold text-[#0F295C]">Welcome to MatifHQ</h1>
            <p className="mt-1.5 text-sm text-slate-600">
              Sign in instantly with Google. Zero email verification delays.
            </p>

            <div className="mt-7 space-y-3">
              <button
                onClick={handleGoogleFreshStart}
                className="w-full py-3.5 px-4 rounded-xl bg-[#2563EB] text-white font-bold text-sm shadow-sm hover:bg-blue-700 transition flex items-center justify-center gap-2.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Continue with Google (New Brand HQ)</span>
              </button>

              <button
                onClick={handleGoogleDemoLogin}
                className="w-full py-3.5 px-4 rounded-xl bg-white border-2 border-[#0F295C]/15 text-[#0F295C] font-bold text-sm hover:bg-slate-50 transition flex items-center justify-center gap-2"
              >
                <Store className="w-4 h-4 text-[#2563EB]" />
                <span>Continue as Matif Creative Studio (Demo)</span>
              </button>
            </div>

            <div className="my-6 flex items-center gap-3 text-xs text-slate-400 font-semibold">
              <div className="h-px bg-slate-200 flex-1" />
              <span>OR EMAIL BACKUP</span>
              <div className="h-px bg-slate-200 flex-1" />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleGoogleFreshStart();
              }}
              className="space-y-3"
            >
              <input
                type="email"
                required
                placeholder="you@yourbrand.com"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
              />
              <input
                type="password"
                required
                placeholder="Create password"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#2563EB]"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#0F295C] text-white font-bold text-sm hover:bg-slate-900 transition"
              >
                Continue with Email
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ===================== 3 STEP ONBOARDING ===================== */}
      {view === 'onboarding' && (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-5 py-10">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
            <div className="flex items-center justify-between mb-6">
              <span className="font-mono text-xs font-bold text-[#2563EB]">STEP {onboardStep} OF 3</span>
              <div className="flex gap-1.5">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`h-2 w-8 rounded-full ${s <= onboardStep ? 'bg-[#2563EB]' : 'bg-slate-200'}`}
                  />
                ))}
              </div>
            </div>

            {onboardStep === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#0F295C]">Name Your Brand HQ</h2>
                  <p className="text-sm text-slate-600 mt-1">Logo upload is optional. We generate clean initials automatically if skipped.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Brand Name</label>
                  <input
                    value={newBrand.brandName}
                    onChange={(e) => setNewBrand({ ...newBrand, brandName: e.target.value })}
                    placeholder="e.g. Zuri Fashion House"
                    className="w-full px-4 py-3.5 rounded-xl border border-slate-200 text-sm font-medium focus:outline-none focus:border-[#2563EB]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Brand Logo (Optional)</label>
                  <label className="flex items-center justify-center gap-2 w-full py-4 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-[#2563EB] text-sm font-semibold text-slate-600">
                    <Upload className="w-4 h-4 text-[#2563EB]" />
                    <span>{newBrand.logoUrl ? 'Logo Selected (Tap to change)' : 'Upload Brand Logo'}</span>
                    <input type="file" accept="image/*" onChange={(e) => handleLogoUpload(e, 'onboarding')} className="hidden" />
                  </label>
                </div>

                <button
                  onClick={() => setOnboardStep(2)}
                  className="w-full py-3.5 rounded-xl bg-[#2563EB] text-white font-bold text-sm hover:bg-blue-700 transition"
                >
                  Continue
                </button>
              </div>
            )}

            {onboardStep === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#0F295C]">Business Mode & Currency</h2>
                  <p className="text-sm text-slate-600 mt-1">Choose how you sell and your default invoice currency.</p>
                </div>

                <div className="grid gap-3">
                  {['Product Vendor', 'Service Provider', 'Hybrid Brand'].map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setNewBrand({ ...newBrand, mode })}
                      className={`p-4 rounded-xl border-2 text-left font-bold text-sm transition ${
                        newBrand.mode === mode
                          ? 'border-[#2563EB] bg-blue-50/50 text-[#0F295C]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">Default Currency</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.values(CURRENCIES).map((c) => (
                      <button
                        key={c.code}
                        onClick={() => setNewBrand({ ...newBrand, currency: c.code })}
                        className={`py-2.5 rounded-xl border text-xs font-bold ${
                          newBrand.currency === c.code
                            ? 'bg-[#0F295C] text-white border-[#0F295C]'
                            : 'bg-white text-slate-600 border-slate-200'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setOnboardStep(1)} className="px-5 py-3.5 rounded-xl border border-slate-200 font-bold text-sm">
                    Back
                  </button>
                  <button
                    onClick={() => setOnboardStep(3)}
                    className="flex-1 py-3.5 rounded-xl bg-[#2563EB] text-white font-bold text-sm"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {onboardStep === 3 && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#0F295C]">Direct Bank Details</h2>
                  <p className="text-sm text-slate-600 mt-1">Autofilled on every invoice so clients pay you directly.</p>
                </div>

                <input
                  value={newBrand.bankName}
                  onChange={(e) => setNewBrand({ ...newBrand, bankName: e.target.value })}
                  placeholder="Bank Name (e.g. GTBank, OPay, Zenith)"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  value={newBrand.accountNumber}
                  onChange={(e) => setNewBrand({ ...newBrand, accountNumber: e.target.value })}
                  placeholder="Account Number"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono"
                />
                <input
                  value={newBrand.accountName}
                  onChange={(e) => setNewBrand({ ...newBrand, accountName: e.target.value })}
                  placeholder="Account Name"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
                />

                <div className="flex gap-3 pt-2">
                  <button onClick={() => setOnboardStep(2)} className="px-5 py-3.5 rounded-xl border border-slate-200 font-bold text-sm">
                    Back
                  </button>
                  <button
                    onClick={completeOnboarding}
                    className="flex-1 py-3.5 rounded-xl bg-[#10B981] text-white font-bold text-sm hover:bg-emerald-600 transition"
                  >
                    Launch My Brand HQ
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================== VENDOR DASHBOARD ===================== */}
      {view === 'dashboard' && (
        <div className="min-h-screen bg-[#F8FAFC] pb-24">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-5 h-18 py-3.5">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {workspace.logoUrl ? (
                  <img src={workspace.logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-cover border border-slate-200" />
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-[#0F295C] text-white font-extrabold text-sm flex items-center justify-center">
                    {initials}
                  </div>
                )}
                <div>
                  <h1 className="font-extrabold text-base text-[#0F295C] leading-tight">{workspace.brandName}</h1>
                  <p className="text-xs text-slate-500 font-mono">matifhq.com/{workspace.slug}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setView('storefront')}
                  className="px-3.5 py-2 rounded-xl bg-blue-50 text-[#2563EB] text-xs font-bold flex items-center gap-1.5 hover:bg-blue-100 transition"
                >
                  <Eye className="w-4 h-4" />
                  <span className="hidden sm:inline">Storefront</span>
                </button>
                <button
                  onClick={() => setView('landing')}
                  className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-[#0F295C]"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </header>

          {/* Desktop Tabs */}
          <div className="max-w-6xl mx-auto px-5 pt-6">
            <div className="hidden md:flex items-center gap-2 mb-6">
              {[
                { id: 'overview', label: 'Overview', icon: Wallet },
                { id: 'showcases', label: 'Showcases', icon: Layers },
                { id: 'invoices', label: 'Invoices & Receipts', icon: FileText },
                { id: 'settings', label: 'Brand Settings', icon: Settings },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setDashTab(t.id)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition ${
                      dashTab === t.id ? 'bg-[#0F295C] text-white' : 'bg-white text-slate-600 border border-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            {/* OVERVIEW TAB */}
            {dashTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80">
                    <p className="text-xs font-mono font-bold text-slate-400">TOTAL BILLED</p>
                    <p className="mt-2 text-3xl font-extrabold font-mono text-[#0F295C]">
                      {formatMoney(totalBilled, workspace.currency)}
                    </p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80">
                    <p className="text-xs font-mono font-bold text-[#10B981]">COLLECTED REVENUE</p>
                    <p className="mt-2 text-3xl font-extrabold font-mono text-[#10B981]">
                      {formatMoney(totalCollected, workspace.currency)}
                    </p>
                  </div>
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80">
                    <p className="text-xs font-mono font-bold text-[#D99B06]">PENDING BALANCE</p>
                    <p className="mt-2 text-3xl font-extrabold font-mono text-[#D99B06]">
                      {formatMoney(totalPending, workspace.currency)}
                    </p>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <button
                    onClick={() => setShowBatchModal(true)}
                    className="p-6 rounded-2xl bg-[#0F295C] text-white text-left flex items-center justify-between hover:bg-slate-900 transition"
                  >
                    <div>
                      <p className="text-xs font-mono text-blue-300 font-bold">BATCH UPLOAD</p>
                      <p className="mt-1 text-lg font-extrabold">New Studio Series or Collection Drop</p>
                    </div>
                    <Plus className="w-6 h-6 shrink-0" />
                  </button>

                  <button
                    onClick={() => {
                      setInvDraft({ clientName: '', clientPhone: '', itemName: '', qty: 1, price: '', deliveryFee: 0 });
                      setShowInvoiceModal(true);
                    }}
                    className="p-6 rounded-2xl bg-[#2563EB] text-white text-left flex items-center justify-between hover:bg-blue-700 transition"
                  >
                    <div>
                      <p className="text-xs font-mono text-blue-100 font-bold">INSTANT BILLING</p>
                      <p className="mt-1 text-lg font-extrabold">Raise Branded Invoice</p>
                    </div>
                    <FileText className="w-6 h-6 shrink-0" />
                  </button>
                </div>

                {/* Storefront Link Card */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono font-bold text-slate-400">SHAREABLE STOREFRONT LINK</p>
                    <p className="mt-1 font-bold text-[#0F295C]">https://matifhq.com/{workspace.slug}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(`https://matifhq.com/${workspace.slug}`);
                        setCopiedSlug(true);
                        setTimeout(() => setCopiedSlug(false), 2000);
                        triggerToast('Storefront link copied');
                      }}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold flex items-center gap-1.5"
                    >
                      {copiedSlug ? <Check className="w-4 h-4 text-[#10B981]" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedSlug ? 'Copied' : 'Copy Link'}</span>
                    </button>
                    <button
                      onClick={() => setView('storefront')}
                      className="px-4 py-2.5 rounded-xl bg-[#0F295C] text-white text-xs font-bold"
                    >
                      Open Preview
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SHOWCASES TAB */}
            {dashTab === 'showcases' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0F295C]">Your Showcases</h2>
                    <p className="text-xs text-slate-500">Manage Studio Series projects and Collection Drops</p>
                  </div>
                  <button
                    onClick={() => setShowBatchModal(true)}
                    className="px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Batch Upload</span>
                  </button>
                </div>

                {workspace.showcases.length === 0 ? (
                  <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
                    <Layers className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="font-bold text-[#0F295C]">No showcases published yet</p>
                    <p className="text-sm text-slate-500 mt-1">Upload a multi slide Studio Series or a batch Collection Drop.</p>
                    <button
                      onClick={() => setShowBatchModal(true)}
                      className="mt-5 px-5 py-2.5 rounded-xl bg-[#2563EB] text-white text-sm font-bold"
                    >
                      Upload First Batch
                    </button>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {workspace.showcases.map((item) => (
                      <div key={item.id} className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 flex flex-col">
                        <div className="relative h-48 bg-slate-100">
                          <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#0F295C]/90 text-white text-[11px] font-bold">
                            {item.type} • {item.images.length} {item.images.length === 1 ? 'photo' : 'photos'}
                          </span>
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between">
                          <div>
                            <p className="text-xs font-mono font-bold text-[#2563EB]">{item.collection}</p>
                            <h3 className="mt-1 font-extrabold text-[#0F295C]">{item.title}</h3>
                            <p className="mt-1 font-mono font-bold text-sm text-slate-700">
                              {formatMoney(item.price, workspace.currency)}
                            </p>
                          </div>
                          <div className="mt-4 flex gap-2">
                            <button
                              onClick={() => startBillFromShowcase(item)}
                              className="flex-1 py-2.5 rounded-xl bg-[#0F295C] text-white text-xs font-bold"
                            >
                              Bill This
                            </button>
                            <button
                              onClick={() => setActiveProjectModal(item)}
                              className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600"
                            >
                              View
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* INVOICES TAB */}
            {dashTab === 'invoices' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0F295C]">Invoices & Official Receipts</h2>
                    <p className="text-xs text-slate-500">Tap any bill to flip status or share crisp PNG on WhatsApp</p>
                  </div>
                  <button
                    onClick={() => {
                      setInvDraft({ clientName: '', clientPhone: '', itemName: '', qty: 1, price: '', deliveryFee: 0 });
                      setShowInvoiceModal(true);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Invoice</span>
                  </button>
                </div>

                {workspace.invoices.length === 0 ? (
                  <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
                    <FileText className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="font-bold text-[#0F295C]">No invoices yet</p>
                    <p className="text-sm text-slate-500 mt-1">Raise your first branded invoice in seconds.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {workspace.invoices.map((inv) => {
                      const total = getInvoiceTotal(inv);
                      const isPaid = inv.status === 'PAID';
                      return (
                        <div
                          key={inv.id}
                          className="bg-white p-5 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono text-xs font-bold text-slate-400">{inv.id}</span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                                  isPaid ? 'bg-emerald-50 text-[#10B981]' : 'bg-amber-50 text-[#D99B06]'
                                }`}
                              >
                                {isPaid ? 'PAID RECEIPT' : 'PENDING'}
                              </span>
                            </div>
                            <p className="mt-1 font-extrabold text-[#0F295C]">{inv.clientName}</p>
                            <p className="text-xs text-slate-500">{inv.items[0]?.name} • {inv.date}</p>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-3">
                            <p className="font-mono font-extrabold text-lg text-[#0F295C]">
                              {formatMoney(total, workspace.currency)}
                            </p>
                            <button
                              onClick={() => toggleInvoiceStatus(inv.id)}
                              className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#0F295C] hover:bg-slate-50"
                            >
                              {isPaid ? 'Mark Pending' : 'Mark Paid'}
                            </button>
                            <button
                              onClick={() => openReceiptPreview(inv)}
                              className="px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold flex items-center gap-1.5"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                              <span>Export</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SETTINGS TAB */}
            {dashTab === 'settings' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 max-w-2xl space-y-5">
                <h2 className="text-xl font-extrabold text-[#0F295C]">Brand & Billing Settings</h2>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Brand Name</label>
                    <input
                      value={workspace.brandName}
                      onChange={(e) => setWorkspace({ ...workspace, brandName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Default Currency</label>
                    <select
                      value={workspace.currency}
                      onChange={(e) => setWorkspace({ ...workspace, currency: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
                    >
                      {Object.values(CURRENCIES).map((c) => (
                        <option key={c.code} value={c.code}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Brand Logo</label>
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer hover:bg-slate-50">
                    <Upload className="w-4 h-4 text-[#2563EB]" />
                    <span>Upload New Logo</span>
                    <input type="file" accept="image/*" onChange={(e) => handleLogoUpload(e, 'settings')} className="hidden" />
                  </label>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Bank Name</label>
                    <input
                      value={workspace.bankName}
                      onChange={(e) => setWorkspace({ ...workspace, bankName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Account Number</label>
                    <input
                      value={workspace.accountNumber}
                      onChange={(e) => setWorkspace({ ...workspace, accountNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Account Name</label>
                    <input
                      value={workspace.accountName}
                      onChange={(e) => setWorkspace({ ...workspace, accountName: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <button
                  onClick={() => triggerToast('Brand settings saved')}
                  className="px-6 py-3 rounded-xl bg-[#0F295C] text-white text-sm font-bold"
                >
                  Save Changes
                </button>
              </div>
            )}
          </div>

          {/* Mobile Bottom Nav */}
          <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-3 py-2 grid grid-cols-4 z-30">
            {[
              { id: 'overview', label: 'Home', icon: Wallet },
              { id: 'showcases', label: 'Showcase', icon: Layers },
              { id: 'invoices', label: 'Invoices', icon: FileText },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map((t) => {
              const Icon = t.icon;
              const active = dashTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setDashTab(t.id)}
                  className={`flex flex-col items-center py-1.5 rounded-xl text-[11px] font-bold ${
                    active ? 'text-[#2563EB]' : 'text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5 mb-0.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* ===================== PUBLIC STOREFRONT PREVIEW ===================== */}
      {view === 'storefront' && (
        <div className="min-h-screen bg-[#F8FAFC] pb-20">
          <div className="bg-[#0F295C] text-white px-5 py-3 flex items-center justify-between text-xs font-bold">
            <span>Public Customer Storefront Preview</span>
            <button onClick={() => setView('dashboard')} className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25">
              Back to Dashboard
            </button>
          </div>

          <div className="max-w-4xl mx-auto px-5 pt-10">
            <div className="bg-white rounded-3xl p-8 border border-slate-200/80 text-center">
              {workspace.logoUrl ? (
                <img src={workspace.logoUrl} alt={workspace.brandName} className="w-20 h-20 rounded-2xl mx-auto object-cover border border-slate-100" />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-[#0F295C] text-white text-2xl font-extrabold flex items-center justify-center mx-auto">
                  {initials}
                </div>
              )}
              <h1 className="mt-4 text-3xl font-extrabold text-[#0F295C]">{workspace.brandName}</h1>
              <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">{workspace.tagline}</p>
            </div>

            <div className="mt-8 grid sm:grid-cols-2 gap-6">
              {workspace.showcases.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setActiveProjectModal(item)}
                  className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 cursor-pointer hover:shadow-md transition"
                >
                  <img src={item.images[0]} alt={item.title} className="w-full h-56 object-cover" />
                  <div className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-[#2563EB]">{item.collection}</span>
                      <span className="font-mono font-extrabold text-[#0F295C]">
                        {formatMoney(item.price, workspace.currency)}
                      </span>
                    </div>
                    <h3 className="mt-1 text-lg font-extrabold text-[#0F295C]">{item.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">{item.images.length} visual slides • Tap to inspect</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================== HIDDEN FOUNDER PORTAL ===================== */}
      {view === 'founder' && (
        <div className="min-h-screen bg-[#0F295C] text-white px-5 py-12 flex items-center justify-center">
          {!founderUnlocked ? (
            <div className="w-full max-w-sm bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/15">
              <div className="flex items-center gap-2 text-[#10B981] font-mono text-xs font-bold mb-2">
                <Shield className="w-4 h-4" />
                <span>FOUNDER HQ</span>
              </div>
              <h2 className="text-2xl font-extrabold">Enter Founder PIN</h2>
              <input
                type="password"
                value={founderPinInput}
                onChange={(e) => setFounderPinInput(e.target.value)}
                placeholder="PIN (2026)"
                className="mt-5 w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-mono text-center tracking-widest"
              />
              <div className="mt-4 flex gap-2">
                <button onClick={() => setView('landing')} className="px-4 py-3 rounded-xl bg-white/10 text-xs font-bold">
                  Exit
                </button>
                <button
                  onClick={() => {
                    if (founderPinInput === '2026') {
                      setFounderUnlocked(true);
                    } else {
                      triggerToast('Incorrect Founder PIN');
                    }
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#10B981] text-[#0F295C] font-extrabold text-sm"
                >
                  Unlock Portal
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-3xl bg-white/10 rounded-3xl p-8 border border-white/15 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-xs text-[#10B981] font-bold">MATIFHQ PRIVATE ADMIN</span>
                  <h2 className="text-2xl font-extrabold">Founder Command Center</h2>
                </div>
                <button onClick={() => setView('landing')} className="px-4 py-2 rounded-xl bg-white/15 text-xs font-bold">
                  Close Portal
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white/10 p-5 rounded-2xl">
                  <p className="text-xs font-mono text-slate-300">ACTIVE WORKSPACE</p>
                  <p className="mt-1 text-lg font-extrabold">{workspace.brandName}</p>
                </div>
                <div className="bg-white/10 p-5 rounded-2xl">
                  <p className="text-xs font-mono text-slate-300">TOTAL SHOWCASES</p>
                  <p className="mt-1 text-2xl font-mono font-extrabold">{workspace.showcases.length}</p>
                </div>
                <div className="bg-white/10 p-5 rounded-2xl">
                  <p className="text-xs font-mono text-slate-300">TOTAL INVOICES</p>
                  <p className="mt-1 text-2xl font-mono font-extrabold">{workspace.invoices.length}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ===================== BATCH UPLOAD MODAL ===================== */}
      {showBatchModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 sm:p-7 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#0F295C]">New Batch Showcase</h3>
              <button onClick={() => setShowBatchModal(false)} className="p-2 rounded-xl hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {['Studio Series', 'Collection Drop'].map((type) => (
                <button
                  key={type}
                  onClick={() => setBatchType(type)}
                  className={`py-2.5 rounded-xl text-xs font-bold border ${
                    batchType === type ? 'bg-[#0F295C] text-white border-[#0F295C]' : 'border-slate-200 text-slate-600'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <input
              value={batchTitle}
              onChange={(e) => setBatchTitle(e.target.value)}
              placeholder={batchType === 'Studio Series' ? 'Project Title (e.g. Social Media Kit)' : 'Item Base Title (e.g. Lagos Street Tee)'}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={batchCollection}
                onChange={(e) => setBatchCollection(e.target.value)}
                placeholder="Collection Tag"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="number"
                value={batchPrice}
                onChange={(e) => setBatchPrice(e.target.value)}
                placeholder="Price"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>

            <div className="flex gap-2">
              <label className="flex-1 py-3 rounded-xl border-2 border-dashed border-slate-200 text-center text-xs font-bold text-slate-600 cursor-pointer hover:border-[#2563EB]">
                Select Multiple Photos
                <input type="file" multiple accept="image/*" onChange={handleBatchFileSelect} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => setBatchImages(SAMPLE_IMAGES.slice(0, 3))}
                className="px-4 py-3 rounded-xl bg-blue-50 text-[#2563EB] text-xs font-bold"
              >
                Load Sample Visuals
              </button>
            </div>

            {batchImages.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {batchImages.map((img, i) => (
                  <div key={i} className="relative h-20 rounded-xl overflow-hidden border border-slate-200">
                    <img src={img} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      onClick={() => setBatchImages((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 bg-black/70 text-white p-1 rounded-full"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={publishBatchUpload}
              className="w-full py-3.5 rounded-xl bg-[#2563EB] text-white font-bold text-sm hover:bg-blue-700"
            >
              Publish {batchType}
            </button>
          </div>
        </div>
      )}

      {/* ===================== NEW INVOICE MODAL ===================== */}
      {showInvoiceModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-[#0F295C]">Create Branded Invoice</h3>
              <button onClick={() => setShowInvoiceModal(false)} className="p-2 rounded-xl hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <input
              value={invDraft.clientName}
              onChange={(e) => setInvDraft({ ...invDraft, clientName: e.target.value })}
              placeholder="Client Name"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={invDraft.clientPhone}
              onChange={(e) => setInvDraft({ ...invDraft, clientPhone: e.target.value })}
              placeholder="Client WhatsApp (e.g. 2348012345678)"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono"
            />
            <input
              value={invDraft.itemName}
              onChange={(e) => setInvDraft({ ...invDraft, itemName: e.target.value })}
              placeholder="Service or Product Name"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                value={invDraft.qty}
                onChange={(e) => setInvDraft({ ...invDraft, qty: e.target.value })}
                placeholder="Qty"
                className="px-3 py-3 rounded-xl border border-slate-200 text-sm font-mono"
              />
              <input
                type="number"
                value={invDraft.price}
                onChange={(e) => setInvDraft({ ...invDraft, price: e.target.value })}
                placeholder="Unit Price"
                className="px-3 py-3 rounded-xl border border-slate-200 text-sm font-mono"
              />
              <input
                type="number"
                value={invDraft.deliveryFee}
                onChange={(e) => setInvDraft({ ...invDraft, deliveryFee: e.target.value })}
                placeholder="Delivery"
                className="px-3 py-3 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>

            <button
              onClick={createInvoice}
              className="w-full py-3.5 rounded-xl bg-[#2563EB] text-white font-bold text-sm"
            >
              Generate Invoice
            </button>
          </div>
        </div>
      )}

      {/* ===================== RECEIPT EXPORT MODAL ===================== */}
      {activeReceipt && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md p-5 max-h-[92vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-[#0F295C]">
                {activeReceipt.status === 'PAID' ? 'Official Paid Receipt' : 'Branded Invoice'} • {activeReceipt.id}
              </h3>
              <button onClick={() => setActiveReceipt(null)} className="p-2 rounded-xl hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {receiptPngUrl && (
              <img
                src={receiptPngUrl}
                alt="Generated Receipt"
                className="w-full rounded-2xl border border-slate-200 shadow-sm"
              />
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={shareReceiptWhatsApp}
                className="py-3 rounded-xl bg-[#10B981] text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Share2 className="w-4 h-4" />
                <span>Share WhatsApp</span>
              </button>
              <button
                onClick={downloadReceiptPng}
                className="py-3 rounded-xl bg-[#0F295C] text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG</span>
              </button>
            </div>

            <button
              onClick={() => toggleInvoiceStatus(activeReceipt.id)}
              className="w-full py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-[#0F295C]"
            >
              {activeReceipt.status === 'PAID' ? 'Switch Back to Pending Invoice' : 'Stamp as Official Paid Receipt'}
            </button>
          </div>
        </div>
      )}

      {/* ===================== STUDIO SERIES VIEWER MODAL ===================== */}
      {activeProjectModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white/95 backdrop-blur px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-mono font-bold text-[#2563EB]">{activeProjectModal.collection}</p>
                <h3 className="font-extrabold text-[#0F295C]">{activeProjectModal.title}</h3>
              </div>
              <button onClick={() => setActiveProjectModal(null)} className="p-2 rounded-xl hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600">{activeProjectModal.description}</p>
              {activeProjectModal.images.map((img, i) => (
                <img key={i} src={img} alt="Slide" className="w-full rounded-2xl border border-slate-100" />
              ))}
              <div className="pt-2 flex items-center justify-between">
                <span className="font-mono text-xl font-extrabold text-[#0F295C]">
                  {formatMoney(activeProjectModal.price, workspace.currency)}
                </span>
                <a
                  href={`https://wa.me/${workspace.whatsapp}?text=${encodeURIComponent(
                    `Hello ${workspace.brandName}, I would like to order or request a quote for ${activeProjectModal.title}.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-xl bg-[#10B981] text-white text-sm font-bold"
                >
                  Order on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
