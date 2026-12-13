import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import {
  CATALOGUE_CATEGORIES,
  IMAGES,
  READY_TO_SHIP_PRODUCTS,
  ROOM_SHOWCASES,
  type FilterCategory,
  type FinishOption,
  type ProductItem,
} from './data/catalog';
import { renderStudioSnapshot } from './three/studioSnapshotter';
import { ThreeInlineSculpture } from './components/ThreeInlineSculpture';
import { ThreeProductInspector } from './components/ThreeProductInspector';
import {
  BagDrawer,
  EditorialModal,
  SavedDrawer,
  SearchModal,
  type BagLineItem,
} from './components/Drawers';

gsap.registerPlugin(ScrollTrigger);

type SortMode = 'lead-time' | 'price-asc' | 'price-desc';

export default function App() {
  // Interactive store state
  const [savedIds, setSavedIds] = useState<string[]>([
    'elara-lounge-chair',
    'ansel-dining-table',
    'vega-sideboard',
  ]);
  const [bagItems, setBagItems] = useState<BagLineItem[]>([]);
  const [inspectedProduct, setInspectedProduct] = useState<ProductItem | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [editorialKey, setEditorialKey] = useState<string | null>(null);

  // Header inversion over red Manifesto / Footer
  const [headerInverted, setHeaderInverted] = useState(false);

  // Catalogue interactive category stack (defaults to 'chairs' like the video)
  const [activeCatId, setActiveCatId] = useState<string>('chairs');
  const [collectionFilter, setCollectionFilter] = useState<FilterCategory>('All');
  const [showAllInCollection, setShowAllInCollection] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('lead-time');

  // Room gallery state
  const [roomIndex, setRoomIndex] = useState(0);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);

  // Newsletter state
  const [emailInput, setEmailInput] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Refs for GSAP & DOM alignment
  const pageRef = useRef<HTMLDivElement>(null);
  const manifestoRef = useRef<HTMLElement>(null);
  const redBarRef = useRef<HTMLDivElement>(null);
  const catStageRef = useRef<HTMLDivElement>(null);
  const catRowRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Pre-rendered Three.js PBR studio snapshots (zero extra live WebGL contexts!)
  const studioSnapshots = useMemo(() => {
    if (typeof document === 'undefined') return {} as Record<string, string>;
    return {
      heroRedChair: renderStudioSnapshot('red-sculpt-chair', {
        width: 480,
        height: 360,
        backgroundHex: '#33312F',
        cameraAngle: [1.35, 0.88, 1.65],
      }),
      heroDiningChair: renderStudioSnapshot('dining-chair', {
        width: 420,
        height: 420,
        backgroundHex: '#E8E3D9',
        cameraAngle: [1.45, 0.72, 1.6],
      }),
      catSwivelChair: renderStudioSnapshot('swivel-chair', {
        width: 460,
        height: 380,
        backgroundHex: '#EAE4DA',
        cameraAngle: [1.4, 0.75, 1.6],
      }),
      catTubularChair: renderStudioSnapshot('tubular-chair', {
        width: 420,
        height: 440,
        backgroundHex: '#DFD8CE',
        cameraAngle: [1.35, 0.72, 1.65],
      }),
      catPendantLamp: renderStudioSnapshot('pendant-lamp', {
        width: 420,
        height: 380,
        backgroundHex: '#EAE4DA',
        cameraAngle: [1.4, 0.6, 1.6],
      }),
      catTableLamp: renderStudioSnapshot('table-lamp', {
        width: 420,
        height: 380,
        backgroundHex: '#DFD8CE',
        cameraAngle: [1.35, 0.75, 1.6],
      }),
    };
  }, []);

  const activeCategory = useMemo(
    () => CATALOGUE_CATEGORIES.find((c) => c.id === activeCatId) ?? CATALOGUE_CATEGORIES[2],
    [activeCatId]
  );

  const leftPreviewSrc = useMemo(() => {
    if (activeCategory.leftPhoto) return activeCategory.leftPhoto;
    if (activeCategory.leftModel === 'swivel-chair') return studioSnapshots.catSwivelChair;
    if (activeCategory.leftModel === 'pendant-lamp') return studioSnapshots.catPendantLamp;
    if (activeCategory.leftModel === 'dining-chair') return studioSnapshots.heroDiningChair;
    return IMAGES.elaraChair;
  }, [activeCategory, studioSnapshots]);

  const rightPreviewSrc = useMemo(() => {
    if (activeCategory.rightPhoto) return activeCategory.rightPhoto;
    if (activeCategory.rightModel === 'tubular-chair') return studioSnapshots.catTubularChair;
    if (activeCategory.rightModel === 'table-lamp') return studioSnapshots.catTableLamp;
    if (activeCategory.rightModel === 'red-sculpt-chair') return studioSnapshots.heroRedChair;
    return IMAGES.marlowSofa;
  }, [activeCategory, studioSnapshots]);

  // Filtered & sorted collection
  const displayedProducts = useMemo(() => {
    const filtered =
      collectionFilter === 'All'
        ? READY_TO_SHIP_PRODUCTS
        : READY_TO_SHIP_PRODUCTS.filter((p) => p.category === collectionFilter);

    const sorted = [...filtered].sort((a, b) => {
      if (sortMode === 'price-asc') return a.priceEur - b.priceEur;
      if (sortMode === 'price-desc') return b.priceEur - a.priceEur;
      return a.leadTimeDays - b.leadTimeDays;
    });

    if (collectionFilter === 'All' && !showAllInCollection) {
      return sorted.slice(0, 4);
    }
    return sorted;
  }, [collectionFilter, showAllInCollection, sortMode]);

  const currentRoom = ROOM_SHOWCASES[roomIndex] ?? ROOM_SHOWCASES[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const handleToggleSave = (productId: string) => {
    setSavedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleAddToBag = (product: ProductItem, finish?: FinishOption) => {
    const chosenFinish = finish ?? product.finishes[0];
    setBagItems((prev) => {
      const idx = prev.findIndex(
        (line) => line.product.id === product.id && line.finish.id === chosenFinish.id
      );
      if (idx >= 0) {
        return prev.map((line, i) =>
          i === idx ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      return [...prev, { product, finish: chosenFinish, quantity: 1 }];
    });
    showToast(`${product.name} added to bag`);
  };

  const handleUpdateBagQty = (productId: string, finishId: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((line) =>
          line.product.id === productId && line.finish.id === finishId
            ? { ...line, quantity: line.quantity + delta }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  };

  const openProductById = (id: string) => {
    const found = READY_TO_SHIP_PRODUCTS.find((p) => p.id === id);
    if (found) setInspectedProduct(found);
  };

  // GSAP Entrance & ScrollTrigger Choreography
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-headline-word', {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-reveal', {
        y: 20,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        delay: 0.2,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      if (manifestoRef.current) {
        ScrollTrigger.create({
          trigger: manifestoRef.current,
          start: 'top 56px',
          end: 'bottom 56px',
          onEnter: () => setHeaderInverted(true),
          onLeave: () => setHeaderInverted(false),
          onEnterBack: () => setHeaderInverted(true),
          onLeaveBack: () => setHeaderInverted(false),
        });
      }

      gsap.from('.manifesto-line', {
        y: 28,
        opacity: 0,
        duration: 0.8,
        stagger: 0.11,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.manifesto-section',
          start: 'top 76%',
          once: true,
        },
        clearProps: 'transform,opacity',
      });

      gsap.from('.footer-wordmark-letter', {
        y: 44,
        opacity: 0,
        duration: 0.7,
        stagger: 0.06,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.halden-footer',
          start: 'top 80%',
          once: true,
        },
        clearProps: 'transform,opacity',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // GSAP Smooth Sliding Red Highlight Band in (02) — CATALOGUE
  useEffect(() => {
    const row = catRowRefs.current[activeCatId];
    const stage = catStageRef.current;
    const bar = redBarRef.current;
    if (!row || !stage || !bar) return;

    const updateBar = () => {
      const stageRect = stage.getBoundingClientRect();
      const rowRect = row.getBoundingClientRect();
      const topOffset = rowRect.top - stageRect.top;
      gsap.to(bar, {
        y: topOffset,
        height: rowRect.height,
        duration: 0.34,
        ease: 'power3.out',
      });
    };

    updateBar();
    window.addEventListener('resize', updateBar);
    return () => window.removeEventListener('resize', updateBar);
  }, [activeCatId]);

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F3EFE7] text-[#141210]">
      {/* Sticky Single-Row 3-Zone Top Bar */}
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 border-b ${
          headerInverted
            ? 'bg-[#D6000A] text-white border-white/25'
            : 'bg-[#F3EFE7] text-[#D6000A] border-[#D6000A]/55'
        }`}
      >
        <div className="mx-auto flex h-11 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-8">
          {/* Zone 1: Single Brand Wordmark */}
          <a
            href="#top"
            className="font-condensed text-base font-medium tracking-[0.04em] whitespace-nowrap shrink-0"
          >
            HALDEN<sup className="ml-0.5 text-[9px] font-normal">®</sup>
          </a>

          {/* Zone 2: 4 Concise Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 font-condensed text-xs font-medium tracking-[0.08em] uppercase"
          >
            <a
              href="#catalogue"
              className="whitespace-nowrap shrink-0 hover:underline underline-offset-4"
            >
              CATALOGUE
            </a>
            <a
              href="#rooms"
              className="whitespace-nowrap shrink-0 hover:underline underline-offset-4"
            >
              ROOMS
            </a>
            <button
              type="button"
              onClick={() => setEditorialKey('our-story')}
              className="whitespace-nowrap shrink-0 uppercase hover:underline underline-offset-4 cursor-pointer"
            >
              ABOUT
            </button>
            <button
              type="button"
              onClick={() => setEditorialKey('materials')}
              className="whitespace-nowrap shrink-0 uppercase hover:underline underline-offset-4 cursor-pointer"
            >
              MATERIALS
            </button>
          </nav>

          {/* Zone 3: Compact Utility Cluster */}
          <div className="flex items-center gap-5 font-condensed text-xs font-medium tracking-[0.08em] uppercase shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="whitespace-nowrap shrink-0 hover:underline underline-offset-4 cursor-pointer"
            >
              SEARCH
            </button>
            <button
              type="button"
              onClick={() => setSavedOpen(true)}
              className="whitespace-nowrap shrink-0 tabular-nums hover:underline underline-offset-4 cursor-pointer"
            >
              SAVED ({savedIds.length})
            </button>
            <button
              type="button"
              onClick={() => setBagOpen(true)}
              className="whitespace-nowrap shrink-0 tabular-nums hover:underline underline-offset-4 cursor-pointer"
            >
              BAG ({bagCount})
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* SECTION 1: HERO — TIMELESS FURNITURE/ */}
        <section className="mx-auto max-w-[1440px] px-4 pt-6 pb-14 sm:px-8 md:pt-8 md:pb-20">
          {/* Row 1: TIMELESS + COLLECTION 2026 Thumbnail */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-9">
              <h1 className="hero-headline-word font-condensed text-[clamp(4.4rem,11.6vw,10.8rem)] font-semibold leading-[0.83] tracking-[-0.025em] text-[#D6000A] uppercase">
                TIMELESS
              </h1>
            </div>

            <div className="hero-reveal lg:col-span-3 flex justify-start lg:justify-end pt-1">
              <button
                type="button"
                onClick={() => openProductById('tove-sculpt-armchair')}
                className="group flex items-stretch gap-3 text-left cursor-pointer"
              >
                <div className="flex flex-col justify-between font-condensed text-[11px] leading-tight tracking-[0.06em] text-[#D6000A] uppercase tabular-nums">
                  <div>
                    <div>COLLECTION</div>
                    <div>2026</div>
                  </div>
                  <div>01–11</div>
                </div>
                <div className="h-[88px] w-[124px] overflow-hidden bg-[#33312F]">
                  {studioSnapshots.heroRedChair && (
                    <img
                      src={studioSnapshots.heroRedChair}
                      alt="Sculptural crimson lounge chair — Collection 2026"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* Row 2: DINING CHAIR Thumbnail + FURNITURE/ + [ EXPLORE COLLECTION ] */}
          <div className="mt-2 grid grid-cols-1 items-end gap-5 lg:grid-cols-12">
            <div className="hero-reveal lg:col-span-2 pb-2">
              <button
                type="button"
                onClick={() => openProductById('korsor-dining-chair')}
                className="group flex items-stretch gap-2.5 text-left cursor-pointer"
              >
                <div className="flex flex-col justify-between font-condensed text-[11px] leading-tight tracking-[0.05em] text-[#D6000A] uppercase tabular-nums">
                  <div>
                    <div>DINING CHAIR</div>
                    <div>32"W X 38"H</div>
                  </div>
                  <div>€640.00</div>
                </div>
                <div className="h-[86px] w-[86px] shrink-0 overflow-hidden bg-[#E8E3D9]">
                  {studioSnapshots.heroDiningChair && (
                    <img
                      src={studioSnapshots.heroDiningChair}
                      alt="Korsør black solid oak dining chair"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                </div>
              </button>
            </div>

            <div className="lg:col-span-7">
              <div className="hero-headline-word font-condensed text-[clamp(4.4rem,11.6vw,10.8rem)] font-semibold leading-[0.83] tracking-[-0.025em] text-[#D6000A] uppercase">
                FURNITURE/
              </div>
            </div>

            <div className="hero-reveal lg:col-span-3 flex lg:justify-end pb-2">
              <a
                href="#catalogue"
                className="font-condensed text-base font-medium tracking-[0.06em] text-[#D6000A] uppercase whitespace-nowrap shrink-0 transition-opacity hover:opacity-75"
              >
                [ EXPLORE COLLECTION ]
              </a>
            </div>
          </div>

          {/* Row 3: WELCOME TO HALDEN + MODULAR SOFA + NEW ARRIVALS // */}
          <div className="mt-10 grid grid-cols-1 items-end gap-8 lg:grid-cols-12 md:mt-16">
            <div className="hero-reveal lg:col-span-4">
              <p className="font-condensed text-sm font-semibold leading-[1.15] tracking-[0.02em] text-[#D6000A] uppercase">
                WELCOME TO HALDEN
                <br />
                — TIMELESS DESIGN,
                <br />
                MADE TO LAST.
              </p>
            </div>

            {/* Center Modular Sofa Showcase */}
            <div className="hero-reveal lg:col-span-5">
              <button
                type="button"
                onClick={() => openProductById('nora-modular-sofa')}
                className="group flex w-full items-stretch gap-3 text-left cursor-pointer"
              >
                <div className="flex flex-col justify-between font-condensed text-[11px] leading-tight tracking-[0.05em] text-[#D6000A] uppercase tabular-nums shrink-0">
                  <div className="text-right">
                    <div>MODULAR SOFA</div>
                    <div>98"W X 38"H</div>
                  </div>
                  <div className="text-right">€5,890</div>
                </div>
                <div className="aspect-[16/9.5] w-full overflow-hidden bg-[#E5DFD2]">
                  <img
                    src={IMAGES.heroModularSofa}
                    alt="Nora Modular Corner Sofa in oatmeal bouclé"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
              </button>
            </div>

            {/* Right New Arrivals Two-Card Pair */}
            <div className="hero-reveal lg:col-span-3">
              <div className="mb-1.5 flex items-center justify-between font-condensed text-xs font-medium tracking-[0.06em] text-[#D6000A] uppercase">
                <span>NEW ARRIVALS</span>
                <span>//</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => openProductById('vega-sideboard')}
                  aria-label="Inspect Vega Sideboard in 3D"
                  className="group aspect-[4/3] overflow-hidden bg-[#E5DFD2] cursor-pointer"
                >
                  <img
                    src={IMAGES.vegaSideboard}
                    alt="Vega Sideboard in smoked oak and brass"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => openProductById('ansel-dining-table')}
                  aria-label="Inspect Ansel Dining Table in 3D"
                  className="group aspect-[4/3] overflow-hidden bg-[#E5DFD2] cursor-pointer"
                >
                  <img
                    src={IMAGES.anselTable}
                    alt="Ansel Dining Table in solid ash"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: FULL-BLEED RED MANIFESTO WITH LIVE 3D INLINE SCULPTURES */}
        <section
          ref={manifestoRef}
          className="manifesto-section w-full bg-[#D6000A] py-28 text-white md:py-40"
        >
          <div className="mx-auto max-w-[1160px] px-6 text-center">
            <h2 className="font-editorial text-[clamp(2rem,4.7vw,4.1rem)] font-normal leading-[1.24] tracking-[-0.015em]">
              <span className="manifesto-line block">
                (Halden) is made for{' '}
                <span className="italic underline decoration-1 underline-offset-[10px]">
                  considered living,
                </span>
              </span>

              <span className="manifesto-line block">
                for beautiful{' '}
                <ThreeInlineSculpture
                  modelType="tufted-armchair"
                  primaryHex="#4D6E7F"
                  frameHex="#3E2A1E"
                  className="mx-1 h-[58px] w-[78px] md:h-[78px] md:w-[104px]"
                />{' '}
                spaces, made to last —
              </span>

              <span className="manifesto-line block">
                furniture that belongs{' '}
                <ThreeInlineSculpture
                  modelType="cognac-egg-chair"
                  primaryHex="#B54B27"
                  frameHex="#C2C5C9"
                  className="mx-1 h-[58px] w-[78px] md:h-[78px] md:w-[104px]"
                />{' '}
                in your everyday,
              </span>

              <span className="manifesto-line block">
                and stays with you for years to come.
              </span>
            </h2>
          </div>
        </section>

        {/* SECTION 3: (02) — CATALOGUE INTERACTIVE STACK */}
        <section id="catalogue" className="mx-auto max-w-[1440px] px-4 pt-12 pb-20 sm:px-8 md:pt-14 md:pb-28">
          <div className="flex flex-col justify-between gap-4 border-b border-[#D7D0C4] pb-8 md:flex-row md:items-start">
            <span className="font-condensed text-xs font-medium tracking-[0.08em] text-[#141210] uppercase">
              (02) — CATALOGUE
            </span>
            <p className="max-w-[380px] font-editorial text-sm leading-snug text-[#2D2925] md:text-[15px]">
              Nine categories, and that&apos;s the whole company. No outlet line, no seasonal drop,
              no second brand for the cheap version. If it isn&apos;t on this list, we don&apos;t make it.
            </p>
          </div>

          {/* Interactive 9-Category Vertical List + Sliding Red Band + Angled Flanking Previews */}
          <div ref={catStageRef} className="relative mt-10 md:mt-14">
            {/* Full-bleed Sliding Red Highlight Band */}
            <div
              ref={redBarRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 w-screen -translate-x-1/2 bg-[#D6000A]"
              style={{ height: 58 }}
            />

            {/* Floating Left Angled Preview Card */}
            <div className="pointer-events-none hidden md:block absolute left-[6%] lg:left-[12%] top-1/2 z-10 -translate-y-1/2 -rotate-[2.5deg] w-[155px] lg:w-[185px] bg-[#E5DFD2] shadow-lg overflow-hidden">
              <img
                src={leftPreviewSrc}
                alt={`${activeCategory.label} preview`}
                referrerPolicy="no-referrer"
                className="aspect-[1.15/1] w-full object-cover"
              />
            </div>

            {/* Floating Right Angled Preview Card */}
            <div className="pointer-events-none hidden md:block absolute right-[6%] lg:right-[12%] top-1/2 z-10 -translate-y-1/2 rotate-[2deg] w-[155px] lg:w-[185px] bg-[#DFD8CE] shadow-lg overflow-hidden">
              <img
                src={rightPreviewSrc}
                alt={`${activeCategory.label} studio piece`}
                referrerPolicy="no-referrer"
                className="aspect-[0.95/1] w-full object-cover"
              />
            </div>

            {/* 9 Centered Category Rows */}
            <div className="relative z-10 mx-auto flex max-w-[420px] flex-col items-center">
              {CATALOGUE_CATEGORIES.map((cat) => {
                const isActive = cat.id === activeCatId;
                return (
                  <button
                    key={cat.id}
                    ref={(el) => {
                      catRowRefs.current[cat.id] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setActiveCatId(cat.id)}
                    onFocus={() => setActiveCatId(cat.id)}
                    onClick={() => {
                      setActiveCatId(cat.id);
                      setCollectionFilter(cat.filterTarget);
                      setShowAllInCollection(true);
                      document
                        .getElementById('ready-to-ship')
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`group relative flex w-full items-baseline justify-center py-2 font-editorial text-4xl tracking-[-0.02em] transition-colors duration-200 md:text-[3.1rem] md:leading-[1.06] cursor-pointer ${
                      isActive ? 'text-white' : 'text-[#141210] hover:text-[#D6000A]'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <sup
                      className={`ml-1 font-condensed text-[11px] font-medium tabular-nums ${
                        isActive ? 'text-white/90' : 'text-[#6E6860]'
                      }`}
                    >
                      {cat.count}
                    </sup>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 4: FINISHED, BOXED, WAITING BY THE DOOR */}
        <section
          id="ready-to-ship"
          className="mx-auto max-w-[1440px] px-4 pt-6 pb-20 sm:px-8 md:pb-24"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[#D7D0C4] pb-6 md:flex-row md:items-end">
            <h2 className="font-editorial text-4xl font-normal tracking-[-0.02em] md:text-[3.35rem] md:leading-none">
              Finished, boxed, waiting by the door
            </h2>
            <p className="max-w-[270px] font-editorial text-sm leading-snug text-[#2D2925] md:text-[15px]">
              Our current collection – ready to ship. Pieces in stock ship within days.
            </p>
          </div>

          {/* Filter Tabs + Sort Control */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'All', label: 'All (14)' },
                  { id: 'Chairs', label: 'Chairs (5)' },
                  { id: 'Tables', label: 'Tables (3)' },
                  { id: 'Seating', label: 'Seating (4)' },
                  { id: 'Storage', label: 'Storage (2)' },
                ] as Array<{ id: FilterCategory; label: string }>
              ).map((tab) => {
                const active = collectionFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setCollectionFilter(tab.id);
                      if (tab.id === 'All') setShowAllInCollection(false);
                    }}
                    className={`rounded-full px-4 py-1.5 font-editorial text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#141210] text-[#F3EFE7]'
                        : 'border border-[#141210]/45 text-[#141210] hover:border-[#141210]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() =>
                setSortMode((prev) =>
                  prev === 'lead-time'
                    ? 'price-asc'
                    : prev === 'price-asc'
                      ? 'price-desc'
                      : 'lead-time'
                )
              }
              className="font-editorial text-sm text-[#141210] hover:text-[#D6000A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sorted by{' '}
              {sortMode === 'lead-time'
                ? 'lead time ↓'
                : sortMode === 'price-asc'
                  ? 'price ↑'
                  : 'price ↓'}
            </button>
          </div>

          {/* 4-Column Product Grid */}
          <div className="mt-6 grid grid-cols-1 gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {displayedProducts.map((product) => (
              <article key={product.id} className="group flex flex-col">
                <div className="relative aspect-[1.02/1] w-full overflow-hidden bg-[#DDD6CB]">
                  <button
                    type="button"
                    onClick={() => setInspectedProduct(product)}
                    className="block h-full w-full cursor-pointer"
                    aria-label={`Inspect ${product.name} in 3D Studio`}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </button>

                  <span className="pointer-events-none absolute top-3 left-3 font-editorial text-xs text-[#2D2925] tabular-nums">
                    {product.indexLabel}
                  </span>

                  <button
                    type="button"
                    onClick={() => setInspectedProduct(product)}
                    aria-label={`Inspect or add ${product.name}`}
                    title="Inspect 3D & Finishes"
                    className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#F3EFE7]/90 text-[#141210] transition-colors hover:bg-[#D6000A] hover:text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="mt-3 flex flex-col flex-1 justify-between">
                  <div>
                    <button
                      type="button"
                      onClick={() => setInspectedProduct(product)}
                      className="text-left font-editorial text-[1.45rem] font-normal leading-tight text-[#141210] hover:text-[#D6000A] cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <p className="mt-0.5 font-editorial text-sm text-[#6E6860]">
                      {product.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[#141210]/45 px-3 py-0.5 font-editorial text-xs text-[#141210]">
                      {product.leadTimeLabel}
                    </span>
                    <span className="font-editorial text-base text-[#141210] tabular-nums">
                      €{product.priceEur.toLocaleString('en-US')}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {collectionFilter === 'All' && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAllInCollection((v) => !v)}
                className="border border-[#141210]/35 px-6 py-2.5 font-condensed text-xs tracking-[0.12em] uppercase transition-colors hover:bg-[#141210] hover:text-[#F3EFE7] cursor-pointer"
              >
                {showAllInCollection ? 'Show Featured 4 Pieces' : 'View All 14 Ready-to-Ship Pieces'}
              </button>
            </div>
          )}
        </section>

        {/* SECTION 5: SEE IT WHERE IT ACTUALLY LIVES */}
        <section id="rooms" className="mx-auto max-w-[1440px] px-4 pt-4 pb-20 sm:px-8 md:pb-24">
          <div className="flex flex-col justify-between gap-4 border-b border-[#D7D0C4] pb-6 md:flex-row md:items-end">
            <h2 className="font-editorial text-4xl font-normal tracking-[-0.02em] md:text-[3.35rem] md:leading-none">
              See it where it actually lives
            </h2>
            <p className="max-w-[300px] font-editorial text-sm leading-snug text-[#2D2925] md:text-[15px]">
              Our furniture in real homes. Explore the pieces in their natural surroundings and get
              inspired.
            </p>
          </div>

          <div className="relative mt-6 aspect-[16/9.2] w-full overflow-hidden bg-[#2C2824]">
            <img
              src={currentRoom.image}
              alt={currentRoom.caption}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />

            {/* Measured bottom contrast scrim */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />

            {/* Interactive Room Hotspots */}
            {currentRoom.hotspots.map((spot) => {
              const isSelected = activeHotspotId === spot.id;
              return (
                <div
                  key={spot.id}
                  style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveHotspotId(spot.id);
                      openProductById(spot.productId);
                    }}
                    className={`group flex items-center gap-2.5 rounded-full bg-[#F3EFE7]/92 py-1.5 pl-1.5 pr-4 text-left text-[#141210] shadow-md transition-transform duration-200 hover:scale-[1.03] cursor-pointer ${
                      isSelected ? 'ring-2 ring-[#D6000A]' : ''
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E5DFD2] text-[#141210] transition-colors group-hover:bg-[#D6000A] group-hover:text-white">
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                    <span className="hidden sm:block leading-tight whitespace-nowrap">
                      <span className="block font-editorial text-sm font-medium">
                        {spot.title}
                      </span>
                      <span className="block font-editorial text-xs text-[#57514A]">
                        {spot.subtitle}
                      </span>
                    </span>
                  </button>
                </div>
              );
            })}

            {/* Bottom Caption & Carousel Controls */}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-5 py-4 text-white sm:px-7 sm:py-5">
              <p className="font-editorial text-sm sm:text-base">{currentRoom.caption}</p>
              <div className="flex items-center gap-4 font-condensed text-sm tracking-wider tabular-nums shrink-0">
                <span>{currentRoom.indexLabel}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRoomIndex((i) => (i - 1 + ROOM_SHOWCASES.length) % ROOM_SHOWCASES.length)
                    }
                    aria-label="Previous room"
                    className="p-1 text-white/90 transition-colors hover:text-white cursor-pointer"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRoomIndex((i) => (i + 1) % ROOM_SHOWCASES.length)}
                    aria-label="Next room"
                    className="p-1 text-white/90 transition-colors hover:text-white cursor-pointer"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* SECTION 6: FULL-BLEED RED EDITORIAL FOOTER */}
      <footer className="halden-footer w-full bg-[#D6000A] pt-14 pb-0 text-white overflow-hidden">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Newsletter Signup */}
            <div className="lg:col-span-6">
              <h2 className="max-w-[390px] font-editorial text-3xl font-normal leading-[1.15] tracking-[-0.015em] md:text-[2.65rem]">
                Four emails a year,
                <br />
                and none of them are sales
              </h2>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!emailInput.trim()) return;
                  setNewsletterSubscribed(true);
                  setEmailInput('');
                }}
                className="mt-7 flex max-w-[420px] items-center rounded-full border border-white/45 p-1 pl-5"
              >
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (newsletterSubscribed) setNewsletterSubscribed(false);
                  }}
                  placeholder={
                    newsletterSubscribed
                      ? 'Subscribed — thank you.'
                      : 'you@somewhere.dk'
                  }
                  className="w-full bg-transparent font-editorial text-base text-white placeholder:text-white/75 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full border border-white/40 bg-white/15 px-5 py-2 font-editorial text-sm text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white hover:text-[#D6000A] cursor-pointer"
                >
                  {newsletterSubscribed ? 'Joined' : 'Sign me up'}
                </button>
              </form>
            </div>

            {/* 3 Navigation Columns */}
            <div className="lg:col-span-6 grid grid-cols-3 gap-6 font-editorial text-base">
              <div>
                <h3 className="text-sm text-white/75">Shop</h3>
                <ul className="mt-3 space-y-1.5">
                  <li>
                    <a href="#catalogue" className="hover:underline underline-offset-4">
                      Catalogue
                    </a>
                  </li>
                  <li>
                    <a href="#ready-to-ship" className="hover:underline underline-offset-4">
                      In stock now
                    </a>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setEditorialKey('contact')}
                      className="hover:underline underline-offset-4 cursor-pointer"
                    >
                      Gift cards
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setEditorialKey('contact')}
                      className="hover:underline underline-offset-4 cursor-pointer"
                    >
                      Trade &amp; contract
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm text-white/75">Workshop</h3>
                <ul className="mt-3 space-y-1.5">
                  <li>
                    <button
                      type="button"
                      onClick={() => setEditorialKey('our-story')}
                      className="hover:underline underline-offset-4 cursor-pointer"
                    >
                      Our story
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setEditorialKey('materials')}
                      className="hover:underline underline-offset-4 cursor-pointer"
                    >
                      Materials
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setEditorialKey('repairs')}
                      className="hover:underline underline-offset-4 cursor-pointer"
                    >
                      Repairs
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setEditorialKey('journal')}
                      className="hover:underline underline-offset-4 cursor-pointer"
                    >
                      Journal
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm text-white/75">Help</h3>
                <ul className="mt-3 space-y-1.5">
                  <li>
                    <button
                      type="button"
                      onClick={() => setEditorialKey('delivery')}
                      className="hover:underline underline-offset-4 cursor-pointer"
                    >
                      Delivery
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setEditorialKey('returns')}
                      className="hover:underline underline-offset-4 cursor-pointer"
                    >
                      Returns
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setEditorialKey('care-guide')}
                      className="hover:underline underline-offset-4 cursor-pointer"
                    >
                      Care guide
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => setEditorialKey('contact')}
                      className="hover:underline underline-offset-4 cursor-pointer"
                    >
                      Contact
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Sub-footer Metadata Row */}
          <div className="mt-16 flex flex-col justify-between gap-4 border-t border-white/25 pt-6 font-editorial text-xs text-white/85 sm:flex-row sm:items-end">
            <div className="space-y-1">
              <p>Halden Møbler ApS · Refshalevej 88, 1432 København K · +45 32 96 11 04</p>
              <p>© 2026 · Made in Denmark, mostly by hand</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditorialKey('contact')}
                className="hover:underline cursor-pointer"
              >
                Instagram
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setEditorialKey('contact')}
                className="hover:underline cursor-pointer"
              >
                Pinterest
              </button>
              <span aria-hidden="true">·</span>
              <a href="mailto:hello@halden.dk" className="hover:underline">
                hello@halden.dk
              </a>
            </div>
          </div>
        </div>

        {/* Full-Bleed Giant Bottom Wordmark */}
        <div
          aria-hidden="true"
          className="mt-8 flex w-full select-none items-end justify-between px-4 font-editorial text-[clamp(4.4rem,16.5vw,15.5rem)] font-normal leading-[0.76] tracking-[0.04em] text-white sm:px-8"
        >
          {['H', 'A', 'L', 'D', 'E', 'N'].map((char) => (
            <span key={char} className="footer-wordmark-letter inline-block">
              {char}
            </span>
          ))}
        </div>
      </footer>

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 border border-[#141210]/20 bg-[#141210] px-5 py-3 font-condensed text-xs tracking-[0.1em] text-[#F3EFE7] uppercase shadow-xl"
        >
          {toastMessage}
        </div>
      )}

      {/* Interactive 3D Product Studio Modal */}
      <ThreeProductInspector
        product={inspectedProduct}
        isSaved={inspectedProduct ? savedIds.includes(inspectedProduct.id) : false}
        onToggleSave={handleToggleSave}
        onAddToBag={handleAddToBag}
        onClose={() => setInspectedProduct(null)}
      />

      {/* Search, Saved, Bag & Editorial Modals */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => setInspectedProduct(p)}
      />
      <SavedDrawer
        open={savedOpen}
        savedIds={savedIds}
        onClose={() => setSavedOpen(false)}
        onToggleSave={handleToggleSave}
        onInspect={(p) => setInspectedProduct(p)}
      />
      <BagDrawer
        open={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateBagQty}
        onClearBag={() => setBagItems([])}
      />
      <EditorialModal pageKey={editorialKey} onClose={() => setEditorialKey(null)} />
    </div>
  );
}
