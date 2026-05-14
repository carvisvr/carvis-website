// Region data: name, side, latin/english label, 3D position (placeholder coords for dummy mesh layout),
// and a content key that maps to the markdown body in `content/{organ}/{slug}.ts`.

export type RegionCoord = [number, number, number]; // x, y, z

export interface RegionDef {
  slug: string;
  name: string;
  latin: string;
  side?: 'L' | 'R' | 'M';
  position: RegionCoord;
  scale?: RegionCoord;
  shape?: 'sphere' | 'box' | 'ellipsoid';
}

export const brainRegions: RegionDef[] = [
  { slug: 'frontal-lobe',     name: 'Frontal lob',       latin: 'Lobus frontalis',     position: [0, 0.6, 1.1],   scale: [0.95, 0.7, 0.8],  shape: 'ellipsoid' },
  { slug: 'parietal-lobe',    name: 'Parietal lob',      latin: 'Lobus parietalis',    position: [0, 0.9, -0.1],  scale: [0.9, 0.6, 0.7],   shape: 'ellipsoid' },
  { slug: 'temporal-lobe',    name: 'Temporal lob',      latin: 'Lobus temporalis',    side: 'L', position: [-0.95, 0.05, 0.3], scale: [0.5, 0.45, 0.85], shape: 'ellipsoid' },
  { slug: 'occipital-lobe',   name: 'Oksipital lob',     latin: 'Lobus occipitalis',   position: [0, 0.55, -1.05], scale: [0.85, 0.55, 0.55], shape: 'ellipsoid' },
  { slug: 'cerebellum',       name: 'Serebellum',        latin: 'Cerebellum',          position: [0, -0.55, -0.7], scale: [0.85, 0.5, 0.6],   shape: 'ellipsoid' },
  { slug: 'brainstem',        name: 'Beyin sapı',        latin: 'Truncus encephali',   position: [0, -0.45, 0.0],  scale: [0.25, 0.5, 0.3],   shape: 'box' },
  { slug: 'hippocampus',      name: 'Hipokampus',        latin: 'Hippocampus',         side: 'L', position: [-0.55, -0.1, 0.1], scale: [0.4, 0.18, 0.22], shape: 'ellipsoid' },
  { slug: 'amygdala',         name: 'Amigdala',          latin: 'Corpus amygdaloideum',side: 'L', position: [-0.5, -0.05, 0.5], scale: [0.18, 0.16, 0.2], shape: 'sphere' },
  { slug: 'thalamus',         name: 'Talamus',           latin: 'Thalamus',            position: [0, 0.15, 0.05],  scale: [0.32, 0.22, 0.32], shape: 'ellipsoid' },
  { slug: 'basal-ganglia',    name: 'Bazal ganglionlar', latin: 'Nuclei basales',      position: [-0.32, 0.25, 0.25], scale: [0.28, 0.22, 0.32], shape: 'ellipsoid' },
  { slug: 'insular-cortex',   name: 'İnsular korteks',   latin: 'Cortex insularis',    side: 'L', position: [-0.7, 0.2, 0.4],   scale: [0.25, 0.3, 0.35], shape: 'ellipsoid' },
  { slug: 'corpus-callosum',  name: 'Korpus kallosum',   latin: 'Corpus callosum',     position: [0, 0.45, 0.1],   scale: [0.55, 0.1, 0.55],  shape: 'ellipsoid' },
];

export const liverRegions: RegionDef[] = [
  { slug: 'segment-1', name: 'Segment I',    latin: 'Lobus caudatus',          position: [0, 0.0, 0.0],     scale: [0.3, 0.25, 0.3], shape: 'box' },
  { slug: 'segment-2', name: 'Segment II',   latin: 'Segmentum II',            position: [-0.6, 0.4, 0.2], scale: [0.4, 0.4, 0.4],  shape: 'box' },
  { slug: 'segment-3', name: 'Segment III',  latin: 'Segmentum III',           position: [-0.6, 0.0, 0.2], scale: [0.4, 0.4, 0.4],  shape: 'box' },
  { slug: 'segment-4', name: 'Segment IV',   latin: 'Segmentum IV',            position: [-0.15, 0.2, 0.3], scale: [0.3, 0.5, 0.4], shape: 'box' },
  { slug: 'segment-5', name: 'Segment V',    latin: 'Segmentum V',             position: [0.25, 0.0, 0.4],  scale: [0.4, 0.4, 0.4], shape: 'box' },
  { slug: 'segment-6', name: 'Segment VI',   latin: 'Segmentum VI',            position: [0.7, 0.0, 0.0],   scale: [0.4, 0.4, 0.4], shape: 'box' },
  { slug: 'segment-7', name: 'Segment VII',  latin: 'Segmentum VII',           position: [0.7, 0.4, -0.1], scale: [0.4, 0.4, 0.4], shape: 'box' },
  { slug: 'segment-8', name: 'Segment VIII', latin: 'Segmentum VIII',          position: [0.25, 0.45, 0.1], scale: [0.4, 0.4, 0.4], shape: 'box' },
];

export const lungRegions: RegionDef[] = [
  { slug: 'right-upper', name: 'Sağ üst lob',  latin: 'Lobus superior pulmonis dextri', side: 'R', position: [0.7, 0.6, 0.0],  scale: [0.5, 0.5, 0.5], shape: 'ellipsoid' },
  { slug: 'right-middle', name: 'Sağ orta lob', latin: 'Lobus medius pulmonis dextri',  side: 'R', position: [0.7, 0.0, 0.1],  scale: [0.45, 0.35, 0.45], shape: 'ellipsoid' },
  { slug: 'right-lower', name: 'Sağ alt lob',  latin: 'Lobus inferior pulmonis dextri', side: 'R', position: [0.7, -0.55, -0.05], scale: [0.55, 0.55, 0.55], shape: 'ellipsoid' },
  { slug: 'left-upper',  name: 'Sol üst lob',  latin: 'Lobus superior pulmonis sinistri', side: 'L', position: [-0.7, 0.3, 0.0], scale: [0.55, 0.65, 0.5], shape: 'ellipsoid' },
  { slug: 'left-lower',  name: 'Sol alt lob',  latin: 'Lobus inferior pulmonis sinistri', side: 'L', position: [-0.7, -0.5, -0.05], scale: [0.55, 0.55, 0.55], shape: 'ellipsoid' },
];

export function regionsFor(organ: 'brain' | 'liver' | 'lung'): RegionDef[] {
  if (organ === 'brain') return brainRegions;
  if (organ === 'liver') return liverRegions;
  return lungRegions;
}
