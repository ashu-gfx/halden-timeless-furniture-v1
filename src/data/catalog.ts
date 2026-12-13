export type ModelType =
  | 'lounge-chair'
  | 'dining-table'
  | 'sofa'
  | 'sideboard'
  | 'dining-chair'
  | 'swivel-chair'
  | 'tubular-chair'
  | 'red-sculpt-chair'
  | 'tufted-armchair'
  | 'cognac-egg-chair'
  | 'pendant-lamp'
  | 'table-lamp';

export type FilterCategory = 'All' | 'Chairs' | 'Tables' | 'Seating' | 'Storage';

export interface FinishOption {
  id: string;
  name: string;
  swatchHex: string;
  primaryHex: string;
  frameHex: string;
}

export interface ProductItem {
  id: string;
  indexLabel: string;
  name: string;
  subtitle: string;
  category: Exclude<FilterCategory, 'All'>;
  catalogueGroup: string;
  leadTimeLabel: string;
  leadTimeDays: number;
  priceEur: number;
  dimensions: string;
  image: string;
  modelType: ModelType;
  description: string;
  materialsNote: string;
  finishes: FinishOption[];
}

export interface CatalogueCategory {
  id: string;
  label: string;
  count: number;
  filterTarget: FilterCategory;
  leftModel: ModelType;
  rightModel: ModelType;
  leftPhoto?: string;
  rightPhoto?: string;
  note: string;
}

export interface RoomHotspot {
  id: string;
  xPercent: number;
  yPercent: number;
  title: string;
  subtitle: string;
  priceEur: number;
  productId: string;
}

export interface RoomShowcase {
  id: string;
  indexLabel: string;
  caption: string;
  image: string;
  hotspots: RoomHotspot[];
}

export const IMAGES = {
  elaraChair: '/src/assets/images/elara_lounge_chair_1796285702439.jpg',
  anselTable: '/src/assets/images/ansel_dining_table_1796285702050.jpg',
  marlowSofa: '/src/assets/images/marlow_two_seater_1796285702651.jpg',
  vegaSideboard: '/src/assets/images/vega_sideboard_1796285703460.jpg',
  heroModularSofa: '/src/assets/images/hero_modular_sofa_1796285703547.jpg',
  christianshavnRoom: '/src/assets/images/christianshavn_apartment_1796285703577.jpg',
};

export const FINISH_PALETTES: Record<string, FinishOption[]> = {
  lounge: [
    { id: 'oat-oak', name: 'Oiled Oak / Bouclé 12', swatchHex: '#E9E2D3', primaryHex: '#ECE6DA', frameHex: '#6F4E37' },
    { id: 'crimson-walnut', name: 'Walnut / Crimson Wool', swatchHex: '#A6111B', primaryHex: '#B5121B', frameHex: '#4E3424' },
    { id: 'charcoal-smoked', name: 'Smoked Oak / Slate', swatchHex: '#3B3A37', primaryHex: '#464542', frameHex: '#2C231D' },
  ],
  wood: [
    { id: 'smoked-ash', name: 'Solid Smoked Ash', swatchHex: '#5A4332', primaryHex: '#5A4332', frameHex: '#423022' },
    { id: 'oiled-oak', name: 'Natural Oiled Oak', swatchHex: '#A7845D', primaryHex: '#A7845D', frameHex: '#8D6D4A' },
    { id: 'ebonized', name: 'Charcoal Ebonized Oak', swatchHex: '#23201E', primaryHex: '#23201E', frameHex: '#171514' },
  ],
  sofa: [
    { id: 'wool-04', name: 'Walnut / Wool 04 Crimson', swatchHex: '#B30D17', primaryHex: '#B30D17', frameHex: '#593D2A' },
    { id: 'boucle-12', name: 'Oiled Oak / Bouclé 12', swatchHex: '#EAE3D5', primaryHex: '#EAE3D5', frameHex: '#7A5A40' },
    { id: 'moss-velvet', name: 'Smoked Oak / Deep Olive', swatchHex: '#4E543E', primaryHex: '#4E543E', frameHex: '#3B2C22' },
  ],
  sideboard: [
    { id: 'smoked-brass', name: 'Smoked Oak / Brushed Brass', swatchHex: '#523B2B', primaryHex: '#523B2B', frameHex: '#C3A35B' },
    { id: 'walnut-black', name: 'Danish Walnut / Matte Black', swatchHex: '#6B4830', primaryHex: '#6B4830', frameHex: '#201F1E' },
  ],
};

export const CATALOGUE_CATEGORIES: CatalogueCategory[] = [
  {
    id: 'all',
    label: 'All products',
    count: 152,
    filterTarget: 'All',
    leftModel: 'lounge-chair',
    rightModel: 'sideboard',
    leftPhoto: IMAGES.elaraChair,
    rightPhoto: IMAGES.vegaSideboard,
    note: 'Complete 2026 permanent collection — made to order and stocked in Copenhagen.',
  },
  {
    id: 'sofas',
    label: 'Sofas',
    count: 12,
    filterTarget: 'Seating',
    leftModel: 'sofa',
    rightModel: 'tufted-armchair',
    leftPhoto: IMAGES.heroModularSofa,
    rightPhoto: IMAGES.marlowSofa,
    note: 'Kiln-dried European hardwood frames paired with high-density natural latex and Belgian wool.',
  },
  {
    id: 'chairs',
    label: 'Chairs',
    count: 34,
    filterTarget: 'Chairs',
    leftModel: 'swivel-chair',
    rightModel: 'tubular-chair',
    note: 'Steam-bent backrests, hand-turned oak legs, and sculptural upholstered shells.',
  },
  {
    id: 'tables',
    label: 'Tables',
    count: 21,
    filterTarget: 'Tables',
    leftModel: 'dining-table',
    rightModel: 'sideboard',
    leftPhoto: IMAGES.anselTable,
    rightPhoto: IMAGES.christianshavnRoom,
    note: 'Full-length solid ash and smoked oak staves joined without veneers.',
  },
  {
    id: 'storage',
    label: 'Storage',
    count: 18,
    filterTarget: 'Storage',
    leftModel: 'sideboard',
    rightModel: 'table-lamp',
    leftPhoto: IMAGES.vegaSideboard,
    rightPhoto: IMAGES.anselTable,
    note: 'Slatted tambour doors, solid brass hardware, and adjustable interior shelving.',
  },
  {
    id: 'beds',
    label: 'Beds',
    count: 9,
    filterTarget: 'All',
    leftModel: 'lounge-chair',
    rightModel: 'sofa',
    leftPhoto: IMAGES.heroModularSofa,
    rightPhoto: IMAGES.elaraChair,
    note: 'Low-slung mortise-and-tenon oak bed frames engineered for silent sleep.',
  },
  {
    id: 'bedsides',
    label: 'Bedsides',
    count: 7,
    filterTarget: 'Storage',
    leftModel: 'sideboard',
    rightModel: 'table-lamp',
    note: 'Compact turned-leg night tables with concealed cable channels.',
  },
  {
    id: 'lighting',
    label: 'Lighting',
    count: 14,
    filterTarget: 'All',
    leftModel: 'pendant-lamp',
    rightModel: 'table-lamp',
    note: 'Spun aluminum shades, glazed ceramic bases, and warm 2700K diffusion.',
  },
  {
    id: 'mirrors',
    label: 'Mirrors',
    count: 11,
    filterTarget: 'All',
    leftModel: 'dining-chair',
    rightModel: 'red-sculpt-chair',
    note: 'Low-iron architectural glass framed in brushed brass and oiled oak.',
  },
];

export const READY_TO_SHIP_PRODUCTS: ProductItem[] = [
  {
    id: 'elara-lounge-chair',
    indexLabel: '(01)',
    name: 'Elara Lounge Chair',
    subtitle: 'Oiled oak, bouclé 12',
    category: 'Chairs',
    catalogueGroup: 'Chairs',
    leadTimeLabel: 'Ships in 3 days',
    leadTimeDays: 3,
    priceEur: 1840,
    dimensions: '74 × 81 × 76 cm',
    image: IMAGES.elaraChair,
    modelType: 'lounge-chair',
    description:
      'Constructed with a pitched solid oak chassis and generous Belgian bouclé cushions. Designed to settle lower into the room without visual weight.',
    materialsNote: 'FSC-certified Danish oak, natural linseed oil finish, 100% virgin wool bouclé.',
    finishes: FINISH_PALETTES.lounge,
  },
  {
    id: 'ansel-dining-table',
    indexLabel: '(02)',
    name: 'Ansel Dining Table',
    subtitle: 'Solid ash, 220 cm',
    category: 'Tables',
    catalogueGroup: 'Tables',
    leadTimeLabel: 'Ships in 3 days',
    leadTimeDays: 3,
    priceEur: 3120,
    dimensions: '220 × 100 × 74 cm',
    image: IMAGES.anselTable,
    modelType: 'dining-table',
    description:
      'An oval-ended dining surface anchored by twin fluted solid ash pillars. Accommodates eight chairs comfortably with ample knee clearance.',
    materialsNote: '40 mm solid European ash staves, CNC-fluted pillar columns, matte hardwax oil.',
    finishes: FINISH_PALETTES.wood,
  },
  {
    id: 'marlow-two-seater',
    indexLabel: '(03)',
    name: 'Marlow Two-Seater',
    subtitle: 'Walnut, wool 04',
    category: 'Seating',
    catalogueGroup: 'Sofas',
    leadTimeLabel: 'Ships in 5 days',
    leadTimeDays: 5,
    priceEur: 4460,
    dimensions: '178 × 88 × 78 cm',
    image: IMAGES.marlowSofa,
    modelType: 'sofa',
    description:
      'Exposed finger-jointed walnut rails cradle deep crimson wool cushions. Compact footprint suited to city apartments and quiet studies.',
    materialsNote: 'American walnut frame, Kvadrat-grade crimson wool bouclé, cold-cure foam & down wrap.',
    finishes: FINISH_PALETTES.sofa,
  },
  {
    id: 'vega-sideboard',
    indexLabel: '(04)',
    name: 'Vega Sideboard',
    subtitle: 'Smoked oak, brass',
    category: 'Storage',
    catalogueGroup: 'Storage',
    leadTimeLabel: 'Last one',
    leadTimeDays: 1,
    priceEur: 2290,
    dimensions: '190 × 45 × 72 cm',
    image: IMAGES.vegaSideboard,
    modelType: 'sideboard',
    description:
      'Four vertically slatted smoked oak doors glide across silent recessed tracks, raised cleanly on turned unlacquered brass legs.',
    materialsNote: 'Ammonia-fumed European oak, solid unlacquered C360 brass base, soft-close hinges.',
    finishes: FINISH_PALETTES.sideboard,
  },
  {
    id: 'korsor-dining-chair',
    indexLabel: '(05)',
    name: 'Korsør Dining Chair',
    subtitle: 'Charcoal oak, woven cord',
    category: 'Chairs',
    catalogueGroup: 'Chairs',
    leadTimeLabel: 'Ships in 4 days',
    leadTimeDays: 4,
    priceEur: 640,
    dimensions: '52 × 50 × 79 cm',
    image: IMAGES.christianshavnRoom,
    modelType: 'dining-chair',
    description:
      'Steam-bent crest rail and hand-turned tapered legs paired with a resilient Danish paper-cord seat.',
    materialsNote: 'Stained solid oak, 130 meters of 3-ply natural paper cord.',
    finishes: FINISH_PALETTES.wood,
  },
  {
    id: 'soren-swivel-barrel',
    indexLabel: '(06)',
    name: 'Søren Swivel Lounge',
    subtitle: 'Ivory bouclé, walnut plinth',
    category: 'Chairs',
    catalogueGroup: 'Chairs',
    leadTimeLabel: 'Ships in 4 days',
    leadTimeDays: 4,
    priceEur: 1620,
    dimensions: '78 × 76 × 72 cm',
    image: IMAGES.elaraChair,
    modelType: 'swivel-chair',
    description:
      'Low barrel silhouette on a concealed 360-degree steel return swivel and dark walnut plinth.',
    materialsNote: 'Bent birch core, wool-alpaca bouclé, walnut base ring.',
    finishes: FINISH_PALETTES.lounge,
  },
  {
    id: 'lyng-tubular-chair',
    indexLabel: '(07)',
    name: 'Lyng Lacquered Chair',
    subtitle: 'Crimson beech, gloss 80',
    category: 'Chairs',
    catalogueGroup: 'Chairs',
    leadTimeLabel: 'Ships in 2 days',
    leadTimeDays: 2,
    priceEur: 790,
    dimensions: '56 × 52 × 74 cm',
    image: IMAGES.marlowSofa,
    modelType: 'tubular-chair',
    description:
      'Bold cylindrical timber legs meeting a bentwood wraparound backrest finished in five coats of Halden crimson lacquer.',
    materialsNote: 'Kiln-dried European beech, waterborne high-build pigment lacquer.',
    finishes: FINISH_PALETTES.sofa,
  },
  {
    id: 'nora-modular-sofa',
    indexLabel: '(08)',
    name: 'Nora Modular Corner',
    subtitle: 'Oatmeal bouclé, 4-piece',
    category: 'Seating',
    catalogueGroup: 'Sofas',
    leadTimeLabel: 'Ships in 6 days',
    leadTimeDays: 6,
    priceEur: 5890,
    dimensions: '310 × 175 × 70 cm',
    image: IMAGES.heroModularSofa,
    modelType: 'sofa',
    description:
      'Generously proportioned four-module corner composition with removable linen-blend covers and hidden steel clips.',
    materialsNote: 'Beech frame, pocket-sprung core, Belgian oatmeal bouclé.',
    finishes: FINISH_PALETTES.lounge,
  },
  {
    id: 'tove-sculpt-armchair',
    indexLabel: '(09)',
    name: 'Tove Sculpt Chair',
    subtitle: 'Crimson wool, blackened steel',
    category: 'Chairs',
    catalogueGroup: 'Chairs',
    leadTimeLabel: 'Ships in 5 days',
    leadTimeDays: 5,
    priceEur: 2150,
    dimensions: '84 × 82 × 74 cm',
    image: IMAGES.marlowSofa,
    modelType: 'red-sculpt-chair',
    description:
      'Asymmetric sculptural shell sculpted for reading corners and gallery lobbies.',
    materialsNote: 'Molded cold foam over steel armature, virgin wool upholstery.',
    finishes: FINISH_PALETTES.sofa,
  },
  {
    id: 'birk-pedestal-table',
    indexLabel: '(10)',
    name: 'Birk Round Table',
    subtitle: 'Smoked oak, Ø 140 cm',
    category: 'Tables',
    catalogueGroup: 'Tables',
    leadTimeLabel: 'Ships in 3 days',
    leadTimeDays: 3,
    priceEur: 2680,
    dimensions: 'Ø 140 × 74 cm',
    image: IMAGES.anselTable,
    modelType: 'dining-table',
    description:
      'Intimate circular dining table resting on a weighted central drum column.',
    materialsNote: 'Solid fumed European oak, chamfered under-bevel.',
    finishes: FINISH_PALETTES.wood,
  },
  {
    id: 'holm-coffee-table',
    indexLabel: '(11)',
    name: 'Holm Slate Low Table',
    subtitle: 'Honed slate, blackened ash',
    category: 'Tables',
    catalogueGroup: 'Tables',
    leadTimeLabel: 'Ships in 2 days',
    leadTimeDays: 2,
    priceEur: 1290,
    dimensions: '130 × 75 × 30 cm',
    image: IMAGES.heroModularSofa,
    modelType: 'dining-table',
    description:
      'Architectural slab coffee table pairing honed Nordic slate with twin recessed plinth legs.',
    materialsNote: 'Honed Alta quartzite slate, solid stained ash plinth.',
    finishes: FINISH_PALETTES.wood,
  },
  {
    id: 'alvar-tufted-lounge',
    indexLabel: '(12)',
    name: 'Alvar Tufted Club',
    subtitle: 'Slate wool, walnut legs',
    category: 'Seating',
    catalogueGroup: 'Sofas',
    leadTimeLabel: 'Ships in 5 days',
    leadTimeDays: 5,
    priceEur: 2490,
    dimensions: '86 × 84 × 78 cm',
    image: IMAGES.elaraChair,
    modelType: 'tufted-armchair',
    description:
      'Deep channel-tufted club armchair upholstered in slate-blue felted wool.',
    materialsNote: 'Walnut tapered legs, Danish worsted wool, hand-pulled tufts.',
    finishes: FINISH_PALETTES.lounge,
  },
  {
    id: 'korsor-high-bench',
    indexLabel: '(13)',
    name: 'Korsør Two-Seat Bench',
    subtitle: 'Walnut, wool 04',
    category: 'Seating',
    catalogueGroup: 'Sofas',
    leadTimeLabel: 'Ships in 4 days',
    leadTimeDays: 4,
    priceEur: 1940,
    dimensions: '150 × 62 × 75 cm',
    image: IMAGES.marlowSofa,
    modelType: 'sofa',
    description:
      'Trim hallway and dining banquette built on the Marlow walnut joinery system.',
    materialsNote: 'Oiled American walnut, crimson wool upholstery.',
    finishes: FINISH_PALETTES.sofa,
  },
  {
    id: 'lund-tall-credenza',
    indexLabel: '(14)',
    name: 'Lund Studio Cabinet',
    subtitle: 'Smoked oak, brass',
    category: 'Storage',
    catalogueGroup: 'Storage',
    leadTimeLabel: 'Ships in 7 days',
    leadTimeDays: 7,
    priceEur: 2840,
    dimensions: '160 × 45 × 88 cm',
    image: IMAGES.vegaSideboard,
    modelType: 'sideboard',
    description:
      'Taller proportioned storage cabinet with internal bottle dividers and cord pass-through.',
    materialsNote: 'Smoked European oak, solid brass pulls and plinth.',
    finishes: FINISH_PALETTES.sideboard,
  },
];

export const ROOM_SHOWCASES: RoomShowcase[] = [
  {
    id: 'christianshavn',
    indexLabel: '01 / 06',
    caption: 'Apartment, Christianshavn — photographed May 2026',
    image: IMAGES.christianshavnRoom,
    hotspots: [
      {
        id: 'hs-pendant',
        xPercent: 26,
        yPercent: 25,
        title: 'Pendant Lamp',
        subtitle: 'Enamel & steel — €410',
        priceEur: 410,
        productId: 'elara-lounge-chair',
      },
      {
        id: 'hs-table-lamp',
        xPercent: 56,
        yPercent: 42,
        title: 'Table Lamp',
        subtitle: 'Glossy ceramic — €185',
        priceEur: 185,
        productId: 'vega-sideboard',
      },
      {
        id: 'hs-dining-table',
        xPercent: 23,
        yPercent: 58,
        title: 'Ansel Dining Table',
        subtitle: 'Solid ash, 220 cm — €3,120',
        priceEur: 3120,
        productId: 'ansel-dining-table',
      },
      {
        id: 'hs-dining-chair',
        xPercent: 34,
        yPercent: 72,
        title: 'Ansel Dining Chair',
        subtitle: 'Solid oak, woven seat — €640',
        priceEur: 640,
        productId: 'korsor-dining-chair',
      },
      {
        id: 'hs-sofa',
        xPercent: 80,
        yPercent: 52,
        title: 'Sofa',
        subtitle: 'Upholstered in fabric — €2,950',
        priceEur: 2950,
        productId: 'marlow-two-seater',
      },
    ],
  },
  {
    id: 'frederiksberg',
    indexLabel: '02 / 06',
    caption: 'Corner Loft, Frederiksberg — photographed April 2026',
    image: IMAGES.heroModularSofa,
    hotspots: [
      {
        id: 'hs-nora',
        xPercent: 36,
        yPercent: 60,
        title: 'Nora Modular Corner',
        subtitle: 'Oatmeal bouclé — €5,890',
        priceEur: 5890,
        productId: 'nora-modular-sofa',
      },
      {
        id: 'hs-holm',
        xPercent: 56,
        yPercent: 76,
        title: 'Holm Slate Low Table',
        subtitle: 'Honed slate — €1,290',
        priceEur: 1290,
        productId: 'holm-coffee-table',
      },
    ],
  },
  {
    id: 'refshaleoen',
    indexLabel: '03 / 06',
    caption: 'Workshop Showroom, Refshaleøen — photographed March 2026',
    image: IMAGES.vegaSideboard,
    hotspots: [
      {
        id: 'hs-vega',
        xPercent: 48,
        yPercent: 62,
        title: 'Vega Sideboard',
        subtitle: 'Smoked oak, brass — €2,290',
        priceEur: 2290,
        productId: 'vega-sideboard',
      },
    ],
  },
  {
    id: 'vesterbro',
    indexLabel: '04 / 06',
    caption: 'Reading Room, Vesterbro — photographed February 2026',
    image: IMAGES.elaraChair,
    hotspots: [
      {
        id: 'hs-elara',
        xPercent: 48,
        yPercent: 54,
        title: 'Elara Lounge Chair',
        subtitle: 'Oiled oak, bouclé 12 — €1,840',
        priceEur: 1840,
        productId: 'elara-lounge-chair',
      },
    ],
  },
  {
    id: 'nordhavn',
    indexLabel: '05 / 06',
    caption: 'Harbour Residence, Nordhavn — photographed January 2026',
    image: IMAGES.marlowSofa,
    hotspots: [
      {
        id: 'hs-marlow',
        xPercent: 52,
        yPercent: 55,
        title: 'Marlow Two-Seater',
        subtitle: 'Walnut, wool 04 — €4,460',
        priceEur: 4460,
        productId: 'marlow-two-seater',
      },
    ],
  },
  {
    id: 'aarhus',
    indexLabel: '06 / 06',
    caption: 'Townhouse Dining, Aarhus — photographed December 2025',
    image: IMAGES.anselTable,
    hotspots: [
      {
        id: 'hs-ansel',
        xPercent: 50,
        yPercent: 54,
        title: 'Ansel Dining Table',
        subtitle: 'Solid ash, 220 cm — €3,120',
        priceEur: 3120,
        productId: 'ansel-dining-table',
      },
    ],
  },
];

export const EDITORIAL_PAGES: Record<string, { title: string; eyebrow: string; paragraphs: string[]; meta: string }> = {
  'our-story': {
    eyebrow: 'WORKSHOP · COPENHAGEN',
    title: 'Made in Denmark, mostly by hand',
    paragraphs: [
      'Halden began in 2018 inside a former boatbuilding shed on Refshaleøen. We produce nine furniture categories—no seasonal drops, no outlet diffusion line, and no hidden veneers.',
      'Every frame is milled from slow-grown European oak, ash, or walnut, finished with cold-pressed linseed oil, and upholstered in heavy Belgian bouclé or worsted wool designed to age over decades.',
    ],
    meta: 'Refshalevej 88, 1432 København K · Open Tuesday–Saturday 10:00–17:30',
  },
  materials: {
    eyebrow: 'TIMBER, WOOL & BRASS',
    title: 'Honest materials that patinate',
    paragraphs: [
      'We specify 40 mm solid timber staves with through-tenon and finger-jointed corner blocks. Rather than sealing wood beneath plastic polyurethane, we hand-rub natural hardwax and linseed oils so scratches can be spot-repaired at home.',
      'Our fabrics are woven to a minimum 85,000 Martindale abrasion cycles, paired with solid unlacquered C360 brass hardware and natural latex cores.',
    ],
    meta: 'Sample boxes of 12 timbers and textiles ship free across the EU within 48 hours.',
  },
  repairs: {
    eyebrow: 'LIFETIME WORKSHOP CARE',
    title: 'Repairs & re-upholstery',
    paragraphs: [
      'Every Halden piece carries an underside brass plate stamped with its workshop batch number. Whether a dog chews a chair leg or you wish to re-cover a Marlow sofa after fifteen years, our joinery unscrews cleanly without destroying the frame.',
    ],
    meta: 'Send photographs to workshop@halden.dk for a fixed repair estimate.',
  },
  journal: {
    eyebrow: 'DISPATCHES · 2026',
    title: 'Notes from Refshaleøen',
    paragraphs: [
      '01. Why we stopped building with particleboard even inside upholstered backs.',
      '02. Fluted solid ash: tooling custom router heads for the Ansel Dining Table.',
      '03. Photographing Christianshavn apartments in low May light.',
    ],
    meta: 'Published quarterly alongside our four-times-yearly letter.',
  },
  delivery: {
    eyebrow: 'LOGISTICS & WHITE GLOVE',
    title: 'Finished, boxed, waiting by the door',
    paragraphs: [
      'In-stock pieces leave our Copenhagen warehouse within 48 hours via dedicated two-person furniture couriers. Larger sofas and dining tables include room-of-choice placement and packaging removal.',
    ],
    meta: 'EU & UK delivery · 3–7 business days on stocked items · 5–7 weeks made to order.',
  },
  returns: {
    eyebrow: 'TRIAL & RETURNS',
    title: '30 days in your own light',
    paragraphs: [
      'Studio photographs never tell the whole story under your own windows. Stocked pieces may be returned within 30 days in original packaging for a full refund, collected directly by our courier.',
    ],
    meta: 'Custom upholstery orders include a 14-day fabric confirmation hold before cutting.',
  },
  'care-guide': {
    eyebrow: 'MAINTENANCE',
    title: 'Oiled timber & wool care',
    paragraphs: [
      'Wipe oiled oak and smoked ash with a barely damp lint-free cloth following the grain. Refresh dry tabletops once a year with Halden cold-pressed maintenance oil.',
      'Vacuum wool bouclé gently with a soft brush attachment monthly and blot spills immediately with unbleached linen.',
    ],
    meta: 'Care kits are included inside the packaging of every timber piece.',
  },
  contact: {
    eyebrow: 'SHOWROOM & TRADE',
    title: 'Visit or write to us',
    paragraphs: [
      'Halden Møbler ApS · Refshalevej 88, 1432 København K, Denmark.',
      'Telephone: +45 32 96 11 04 · Email: hello@halden.dk · Trade & architects: trade@halden.dk.',
    ],
    meta: 'Private trade appointments available Monday mornings.',
  },
};
