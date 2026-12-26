import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogoWithWordmark } from '../brand/MatifLogoMark';

export function PublicFooter() {
  const [clicks, setClicks] = useState(0);
  const navigate = useNavigate();

  const handleAttributionClick = () => {
    const next = clicks + 1;
    setClicks(next);
    if (next >= 3) {
      setClicks(0);
      navigate('/founder-hq');
    }
  };

  return (
    <footer className="bg-canvas text-ink">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center">
            <BrandLogoWithWordmark size={36} showSubtitle />
          </Link>
          <p className="text-sm text-ink/62 leading-relaxed max-w-xs">
            An all-in-one digital headquarters for independent businesses, product vendors, and creative studios.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-ink mb-4">Platform</h4>
          <ul className="space-y-2.5 text-sm text-ink/62">
            <li>
              <Link to="/marketplace" className="hover:text-ink transition-colors">
                Marketplace
              </Link>
            </li>
            <li>
              <a href="/#modes" className="hover:text-ink transition-colors">
                Business Modes
              </a>
            </li>
            <li>
              <a href="/#features" className="hover:text-ink transition-colors">
                Studio Series &amp; Drops
              </a>
            </li>
            <li>
              <Link to="/store/matifcreative" className="hover:text-ink transition-colors">
                Sample Storefront
              </Link>
            </li>
            <li>
              <Link to="/auth" className="hover:text-ink transition-colors">
                Sign In
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-ink mb-4">Legal Centre</h4>
          <ul className="space-y-2.5 text-sm text-ink/62">
            <li>
              <Link to="/legal/terms-of-service" className="hover:text-ink transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link to="/legal/privacy-policy" className="hover:text-ink transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link to="/legal/data-protection-policy" className="hover:text-ink transition-colors">
                Data Protection
              </Link>
            </li>
            <li>
              <Link to="/legal" className="hover:text-ink transition-colors">
                All Platform Policies
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-ink mb-4">Contact</h4>
          <ul className="space-y-2.5 text-sm text-ink/62">
            <li>hello@matifhq.com</li>
            <li>Lagos & Ibadan, Nigeria</li>
            <li>Mon – Sat · 9am – 6pm WAT</li>
          </ul>
        </div>
      </div>

      <div className="">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink/52">
          <button
            type="button"
            onClick={handleAttributionClick}
            className="text-left hover:text-ink/80 transition-colors cursor-pointer"
          >
            2026 © MatifHQ · A product of Matif Creative Studio
          </button>
          <p>MatifHQ does not custody or verify customer bank transfers.</p>
        </div>
      </div>
    </footer>
  );
}
