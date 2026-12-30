export enum AnimationMedium {
  HandDrawn2D = '2D Hand-Drawn',
  CG3D = '3D CG',
  StopMotion = 'Stop Motion',
  MotionGraphics = 'Motion Graphics',
  MixedMedia = 'Mixed Media',
}

export enum ProductionStage {
  Spark = 'Spark',
  Treatment = 'Treatment',
  Storyboard = 'Storyboard',
  Animatic = 'Animatic',
  Production = 'In Production',
}

export const ALL_MEDIUMS: AnimationMedium[] = [
  AnimationMedium.HandDrawn2D,
  AnimationMedium.CG3D,
  AnimationMedium.StopMotion,
  AnimationMedium.MotionGraphics,
  AnimationMedium.MixedMedia,
];

export const ALL_STAGES: ProductionStage[] = [
  ProductionStage.Spark,
  ProductionStage.Treatment,
  ProductionStage.Storyboard,
  ProductionStage.Animatic,
  ProductionStage.Production,
];

export const FRAME_RATES = ['12 fps', '15 fps', '24 fps', '30 fps', '60 fps'] as const;
export type FrameRate = (typeof FRAME_RATES)[number];

export const ASPECT_RATIOS = ['16:9', '2.39:1', '4:3', '1:1', '9:16'] as const;
export type AspectRatio = (typeof ASPECT_RATIOS)[number];

export type FrameMotif = 'horizon' | 'arches' | 'aperture' | 'grid' | 'waves';

export interface StoryBeat {
  id: string;
  title: string;
  note: string;
  completed: boolean;
}

export interface IdeaNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface AnimationIdea {
  id: string;
  title: string;
  logline: string;
  synopsis: string;
  visualDirection: string;
  medium: AnimationMedium;
  stage: ProductionStage;
  duration: string;
  frameRate: FrameRate;
  aspectRatio: AspectRatio;
  tags: string[];
  palette: string[];
  coverImage?: string;
  frameMotif: FrameMotif;
  beats: StoryBeat[];
  notes?: IdeaNote[];
  likes?: number;
  bookmarked: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ActiveView = 'board' | 'collections' | 'pipeline' | 'contact' | 'about';
export type SortOption = 'newest' | 'bookmarked' | 'title' | 'popular';
export type BoardLayoutMode = 'grid' | 'list';

export const PALETTE_PRESETS: { name: string; colors: string[] }[] = [
  { name: 'Cobalt Twilight', colors: ['#1E293B', '#2563EB', '#E2E8F0', '#D97706'] },
  { name: 'Archival Paper', colors: ['#141413', '#52524E', '#B45309', '#F5F5F0'] },
  { name: 'Coastal Slate', colors: ['#1C2B33', '#476A78', '#9BB1BA', '#E6E9E8'] },
  { name: 'Gallery Chalk', colors: ['#1E232A', '#3B82F6', '#94A3B8', '#F8FAFC'] },
  { name: 'Forest Diorama', colors: ['#2C362B', '#5A6B47', '#C07A3D', '#EAE3D2'] },
];

export const FRAME_MOTIFS: { id: FrameMotif; label: string }[] = [
  { id: 'horizon', label: 'Horizon' },
  { id: 'arches', label: 'Arches' },
  { id: 'aperture', label: 'Aperture' },
  { id: 'grid', label: 'Drafting Grid' },
  { id: 'waves', label: 'Contours' },
];
