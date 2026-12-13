import { useEffect, useState } from 'react';
import { Minus, Plus, Search, Trash2, X } from 'lucide-react';
import type { FinishOption, ProductItem } from '../data/catalog';
import { EDITORIAL_PAGES, READY_TO_SHIP_PRODUCTS } from '../data/catalog';

export interface BagLineItem {
  product: ProductItem;
  finish: FinishOption;
  quantity: number;
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectProduct: (product: ProductItem) => void;
}

export function SearchModal({ open, onClose, onSelectProduct }: SearchModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const trimmed = query.trim().toLowerCase();
  const matches = READY_TO_SHIP_PRODUCTS.filter(
    (p) =>
      !trimmed ||
      p.name.toLowerCase().includes(trimmed) ||
      p.subtitle.toLowerCase().includes(trimmed) ||
      p.category.toLowerCase().includes(trimmed) ||
      p.catalogueGroup.toLowerCase().includes(trimmed)
  ).slice(0, 8);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search Halden catalogue"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[740px] bg-[#F3EFE7] text-[#141210] shadow-2xl border border-[#141210]/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#D7D0C4] px-5 py-4">
          <Search className="h-4 w-4 text-[#D6000A] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chairs, solid ash tables, smoked oak, bouclé..."
            className="w-full bg-transparent font-editorial text-xl placeholder:text-[#6E6860] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 text-[#141210] hover:text-[#D6000A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#D7D0C4]">
          {matches.length === 0 ? (
            <p className="px-6 py-10 text-center font-editorial text-lg text-[#6E6860]">
              No pieces matched "{query}". Try oak, bouclé, sofa, or dining.
            </p>
          ) : (
            matches.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectProduct(item);
                  onClose();
                }}
                className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[#E8E2D5]"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-14 w-18 object-cover bg-[#E8E2D5]"
                  />
                  <div>
                    <p className="font-editorial text-lg font-medium leading-tight">{item.name}</p>
                    <p className="font-editorial text-sm text-[#6E6860]">{item.subtitle}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-editorial text-base tabular-nums">
                    €{item.priceEur.toLocaleString('en-US')}
                  </p>
                  <p className="font-condensed text-[11px] tracking-wider text-[#6E6860] uppercase">
                    {item.leadTimeLabel}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface SavedDrawerProps {
  open: boolean;
  savedIds: string[];
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onInspect: (product: ProductItem) => void;
}

export function SavedDrawer({
  open,
  savedIds,
  onClose,
  onToggleSave,
  onInspect,
}: SavedDrawerProps) {
  if (!open) return null;
  const items = READY_TO_SHIP_PRODUCTS.filter((p) => savedIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Saved pieces"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-[420px] flex-col bg-[#F3EFE7] text-[#141210] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#D7D0C4] px-6 py-5">
          <h3 className="font-condensed text-sm tracking-[0.14em] text-[#D6000A] uppercase">
            Saved ({items.length})
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved drawer"
            className="p-1.5 hover:text-[#D6000A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#D7D0C4] px-6">
          {items.length === 0 ? (
            <p className="py-12 font-editorial text-lg text-[#6E6860]">
              No pieces saved yet. Tap the heart icon in any 3D preview to bookmark pieces for your project.
            </p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex items-center gap-4 py-4">
                <button
                  type="button"
                  onClick={() => {
                    onInspect(item);
                    onClose();
                  }}
                  className="h-16 w-20 shrink-0 overflow-hidden bg-[#E8E2D5]"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => {
                      onInspect(item);
                      onClose();
                    }}
                    className="block text-left font-editorial text-lg leading-tight hover:text-[#D6000A]"
                  >
                    {item.name}
                  </button>
                  <p className="font-editorial text-sm text-[#6E6860]">{item.subtitle}</p>
                  <p className="mt-1 font-editorial text-sm tabular-nums">
                    €{item.priceEur.toLocaleString('en-US')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleSave(item.id)}
                  aria-label={`Remove ${item.name} from saved`}
                  className="p-2 text-[#6E6860] hover:text-[#D6000A]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface BagDrawerProps {
  open: boolean;
  items: BagLineItem[];
  onClose: () => void;
  onUpdateQty: (productId: string, finishId: string, delta: number) => void;
  onClearBag: () => void;
}

export function BagDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onClearBag,
}: BagDrawerProps) {
  const [checkedOut, setCheckedOut] = useState(false);

  useEffect(() => {
    if (!open) setCheckedOut(false);
  }, [open]);

  if (!open) return null;

  const subtotal = items.reduce((sum, line) => sum + line.product.priceEur * line.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-[440px] flex-col bg-[#F3EFE7] text-[#141210] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#D7D0C4] px-6 py-5">
          <h3 className="font-condensed text-sm tracking-[0.14em] text-[#D6000A] uppercase">
            Bag ({items.reduce((s, i) => s + i.quantity, 0)})
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="p-1.5 hover:text-[#D6000A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#D7D0C4] px-6">
          {checkedOut ? (
            <div className="py-12">
              <p className="font-condensed text-xs tracking-[0.14em] text-[#D6000A] uppercase">
                Reservation #HLD-2026
              </p>
              <h4 className="mt-2 font-editorial text-3xl">Your order is in the workshop queue.</h4>
              <p className="mt-3 font-editorial text-lg leading-relaxed text-[#6E6860]">
                Our Copenhagen dispatch desk will confirm your white-glove delivery window within one business day.
              </p>
            </div>
          ) : items.length === 0 ? (
            <p className="py-12 font-editorial text-lg text-[#6E6860]">
              Your bag is empty. Select any ready-to-ship piece or room hotspot to add it.
            </p>
          ) : (
            items.map((line) => (
              <div key={`${line.product.id}-${line.finish.id}`} className="flex items-center gap-4 py-4">
                <img
                  src={line.product.image}
                  alt={line.product.name}
                  referrerPolicy="no-referrer"
                  className="h-18 w-22 shrink-0 object-cover bg-[#E8E2D5]"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-editorial text-lg leading-tight">{line.product.name}</p>
                  <p className="font-editorial text-xs text-[#6E6860]">{line.finish.name}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-[#141210]/20">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(line.product.id, line.finish.id, -1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 hover:bg-[#E8E2D5]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-2.5 font-condensed text-xs tabular-nums">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(line.product.id, line.finish.id, 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 hover:bg-[#E8E2D5]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <span className="font-editorial text-base tabular-nums">
                      €{(line.product.priceEur * line.quantity).toLocaleString('en-US')}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && !checkedOut && (
          <div className="border-t border-[#D7D0C4] px-6 py-5">
            <div className="flex items-baseline justify-between">
              <span className="font-condensed text-xs tracking-wider text-[#6E6860] uppercase">
                Subtotal (incl. EU VAT)
              </span>
              <span className="font-editorial text-2xl tabular-nums">
                €{subtotal.toLocaleString('en-US')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setCheckedOut(true);
                onClearBag();
              }}
              className="mt-4 w-full bg-[#D6000A] py-3.5 font-condensed text-sm tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#B80008]"
            >
              Reserve & Dispatch
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

interface EditorialModalProps {
  pageKey: string | null;
  onClose: () => void;
}

export function EditorialModal({ pageKey, onClose }: EditorialModalProps) {
  if (!pageKey) return null;
  const content = EDITORIAL_PAGES[pageKey];
  if (!content) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={content.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[640px] bg-[#F3EFE7] p-8 text-[#141210] shadow-2xl md:p-11"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <p className="font-condensed text-xs tracking-[0.14em] text-[#D6000A] uppercase">
            {content.eyebrow}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-[#141210] hover:text-[#D6000A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <h3 className="mt-3 font-editorial text-4xl font-medium tracking-tight">{content.title}</h3>
        <div className="mt-5 space-y-4 font-editorial text-lg leading-relaxed text-[#2D2925]">
          {content.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <p className="mt-7 border-t border-[#D7D0C4] pt-4 font-condensed text-xs tracking-wider text-[#6E6860] uppercase">
          {content.meta}
        </p>
      </div>
    </div>
  );
}
