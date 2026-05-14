export interface RegionContent {
  name: string;
  latin: string;
  location: string;
  function: string[];
  carvis: string;
  pathologies: string[];
  reference: string;
}

type Loader = () => Promise<{ default: RegionContent }>;

const brain: Record<string, Loader> = {
  'frontal-lobe':    () => import('@/content/brain/frontal-lobe'),
  'parietal-lobe':   () => import('@/content/brain/parietal-lobe'),
  'temporal-lobe':   () => import('@/content/brain/temporal-lobe'),
  'occipital-lobe':  () => import('@/content/brain/occipital-lobe'),
  'cerebellum':      () => import('@/content/brain/cerebellum'),
  'brainstem':       () => import('@/content/brain/brainstem'),
  'hippocampus':     () => import('@/content/brain/hippocampus'),
  'amygdala':        () => import('@/content/brain/amygdala'),
  'thalamus':        () => import('@/content/brain/thalamus'),
  'basal-ganglia':   () => import('@/content/brain/basal-ganglia'),
  'insular-cortex':  () => import('@/content/brain/insular-cortex'),
  'corpus-callosum': () => import('@/content/brain/corpus-callosum'),
};

const liver: Record<string, Loader> = {
  'segment-1': () => import('@/content/liver/segment-1'),
  'segment-2': () => import('@/content/liver/segment-2'),
  'segment-3': () => import('@/content/liver/segment-3'),
  'segment-4': () => import('@/content/liver/segment-4'),
  'segment-5': () => import('@/content/liver/segment-5'),
  'segment-6': () => import('@/content/liver/segment-6'),
  'segment-7': () => import('@/content/liver/segment-7'),
  'segment-8': () => import('@/content/liver/segment-8'),
};

const lung: Record<string, Loader> = {
  'right-upper':  () => import('@/content/lung/right-upper'),
  'right-middle': () => import('@/content/lung/right-middle'),
  'right-lower':  () => import('@/content/lung/right-lower'),
  'left-upper':   () => import('@/content/lung/left-upper'),
  'left-lower':   () => import('@/content/lung/left-lower'),
};

const registry = { brain, liver, lung } as const;

export type Organ = keyof typeof registry;

export async function loadRegion(organ: Organ, slug: string): Promise<RegionContent | null> {
  const loader = registry[organ][slug];
  if (!loader) return null;
  const mod = await loader();
  return mod.default;
}
