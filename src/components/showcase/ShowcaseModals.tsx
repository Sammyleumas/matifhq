import React, { useState } from 'react';
import { X, ArrowLeft, ArrowRight, MessageCircle, ChevronUp, ChevronDown, Upload } from 'lucide-react';
import type { BrandProfile, StudioProject } from '../../types/matif';
import { formatMoney } from '../../lib/currency';
import { buildWhatsAppUrl, shareOrderMessage } from '../../lib/whatsapp';
import { MATIF_IMAGES } from '../../data/seedData';
import { SafeImage } from '../ui/SafeImage';

export function StudioSeriesViewerModal({
  project,
  brand,
  onClose,
  onBill,
}: {
  project: StudioProject;
  brand: BrandProfile;
  onClose: () => void;
  onBill?: (project: StudioProject) => void;
}) {
  const [slideIdx, setSlideIdx] = useState(0);
  const slides = project.images.length ? project.images : [{ id: 'fallback', url: MATIF_IMAGES.studioSeries, caption: '' }];
  const current = slides[Math.min(slideIdx, slides.length - 1)];

  return (
    <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-surface/95 backdrop-blur px-6 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-accent">{project.category} · Slide {slideIdx + 1} of {slides.length}</p>
            <h3 className="text-lg font-bold text-ink truncate">{project.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg bg-elevated/75 hover:bg-elevated flex items-center justify-center text-ink/75 hover:text-ink"
            aria-label="Close viewer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-canvas">
            <SafeImage src={current.url} alt={current.caption || project.title} className="w-full h-full object-cover" loading="eager" />
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i === 0 ? slides.length - 1 : i - 1))}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#151827]/80 text-[#FDF6EC] flex items-center justify-center hover:bg-canvas"
                  aria-label="Previous slide"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#151827]/80 text-[#FDF6EC] flex items-center justify-center hover:bg-canvas"
                  aria-label="Next slide"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {current.caption && (
            <p className="text-xs text-ink/62">{current.caption}</p>
          )}

          {slides.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  className={`w-20 h-14 rounded-lg overflow-hidden shrink-0 transition-colors ${
 i === slideIdx ? '' : 'opacity-60 hover:opacity-100'
}`}
                >
                  <SafeImage src={s.url} alt={`Slide ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <p className="text-sm text-ink/72 leading-relaxed">{project.description}</p>

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-ink/50">Starting rate</p>
              <p className="font-mono text-xl font-bold text-ink tabular-nums">
                {project.startingPrice > 0
                  ? formatMoney(project.startingPrice, brand.settings.currency)
                  : 'Custom quote'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {onBill && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBill(project);
                  }}
                  className="px-4 py-2.5 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold"
                >
                  Bill This Project
                </button>
              )}
              <a
                href={buildWhatsAppUrl(
                  brand.whatsapp,
                  shareOrderMessage(brand, project.title, project.startingPrice),
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-elevated/75 hover:bg-elevated text-ink text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4 text-paid" />
                <span>Inquire on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NewStudioProjectModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (project: Omit<StudioProject, 'id' | 'createdAt'>) => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Brand Design');
  const [description, setDescription] = useState('');
  const [startingPrice, setStartingPrice] = useState('');
  const [images, setImages] = useState<{ id: string; url: string; caption: string }[]>([]);
  const [error, setError] = useState('');

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setImages((prev) => [
          ...prev,
          { id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`, url: String(reader.result || ''), caption: '' },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[idx], next[target]] = [next[target], next[idx]];
    setImages(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Enter a project title.');
      return;
    }
    const finalSlides = images.length
      ? images
      : [{ id: `img_${Date.now()}`, url: MATIF_IMAGES.studioSeries, caption: 'Studio presentation cover.' }];
    onSave({
      title: title.trim(),
      category: category.trim() || 'Brand Showcase',
      description: description.trim() || 'Creative showcase published on MatifHQ.',
      startingPrice: Number(startingPrice || 0),
      images: finalSlides,
      isPublished: true,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-backdrop backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-surface rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-ink">New Studio Series Project</h3>
          <button type="button" onClick={onClose} className="p-2 text-ink/60 hover:text-ink" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && <p className="text-xs text-danger">{error}</p>}

        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Project title"
          className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink focus:outline-none"
        />

        <div className="grid grid-cols-2 gap-3">
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category"
            className="px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink focus:outline-none"
          />
          <input
            type="number"
            min="0"
            value={startingPrice}
            onChange={(e) => setStartingPrice(e.target.value)}
            placeholder="Starting price"
            className="px-3.5 py-2.5 rounded-lg bg-canvas text-sm font-mono text-ink focus:outline-none"
          />
        </div>

        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe scope, deliverables, and creative direction"
          className="w-full px-3.5 py-2.5 rounded-lg bg-canvas text-sm text-ink focus:outline-none resize-none"
        />

        <div className="flex gap-2">
          <label className="flex-1 py-2.5 rounded-lg text-xs font-medium text-ink/78 flex items-center justify-center gap-2 cursor-pointer bg-elevated/75">
            <Upload className="w-4 h-4 text-accent" />
            <span>Upload slides</span>
            <input type="file" multiple accept="image/*" onChange={handleFiles} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() =>
              setImages([
                { id: 's1', url: MATIF_IMAGES.studioSeries, caption: 'Stationery & packaging system' },
                { id: 's2', url: MATIF_IMAGES.modeService, caption: 'Color & typographic review' },
              ])
            }
            className="px-3.5 py-2.5 rounded-lg bg-elevated/75 hover:bg-elevated text-xs font-medium text-ink/78 hover:text-ink"
          >
            Add samples
          </button>
        </div>

        {images.length > 0 && (
          <div className="space-y-2">
            {images.map((img, i) => (
              <div key={img.id} className="flex items-center gap-3 p-2 rounded-lg bg-canvas">
                <img src={img.url} alt="" className="w-12 h-9 rounded object-cover shrink-0" />
                <span className="text-xs text-ink/70 flex-1 truncate">Slide {i + 1}</span>
                <button type="button" onClick={() => moveSlide(i, -1)} disabled={i === 0} className="p-1 text-ink/60 disabled:opacity-30">
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => moveSlide(i, 1)} disabled={i === images.length - 1} className="p-1 text-ink/60 disabled:opacity-30">
                  <ChevronDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((item) => item.id !== img.id))}
                  className="p-1 text-danger"
                  aria-label="Remove slide"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="submit"
          className="w-full py-3 rounded-lg bg-violet hover:bg-violet-hover text-on-violet text-sm font-semibold"
        >
          Publish Studio Series
        </button>
      </form>
    </div>
  );
}
