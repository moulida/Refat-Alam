export type PostCategory =
  | 'Physics'
  | 'Mathematics'
  | 'Programming'
  | 'Science'
  | 'Islamic';
export type FormulaCategory = 'Algebra' | 'Geometry' | 'Physics' | 'Calculus';
export type ApkIconTheme = 'blue' | 'emerald' | 'indigo' | 'teal';
export type HeroTopic = 'Physics' | 'Islamic Corner' | 'Mathematics' | 'Programming';

export interface IslamicResource {
  id: string;
  title: string;
  kind: 'Supplication (Dua)' | 'Quranic Reflection' | 'Golden Age Pioneer';
  arabic?: string;
  transliteration?: string;
  translation: string;
  reference: string;
  notes: string;
  isSeed?: boolean;
}

export interface IslamicSpotlightSlide {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  imageUrl: string;
  equationLatex?: string;
  arabic?: string;
  transliteration?: string;
  reference?: string;
  fullContent: string;
  isFaithDiscoveryTrigger?: boolean;
  isSeed?: boolean;
}

export interface HeroSlide {
  id: string;
  topic: HeroTopic;
  kicker: string;
  title: string;
  subtitle: string;
  equationPreview: string;
  imageUrl: string;
  accent: 'blue' | 'emerald';
  ctaLabel: string;
  templateKind?: 'einstein' | 'euclid' | 'pioneers' | 'article';
  articleContent?: string;
  highlights?: string[];
  isSeed?: boolean;
}

export interface PostItem {
  id: string;
  title: string;
  category: PostCategory;
  summary: string;
  content: string;
  imageUrl?: string;
  readTime: string;
  authorId: string;
  authorName: string;
  isPublished: boolean;
  createdAtLabel?: string;
  isSeed?: boolean;
}

export interface FormulaItem {
  id: string;
  title: string;
  category: FormulaCategory;
  latex: string;
  explanation: string;
  variables?: string;
  authorId: string;
  isPublished: boolean;
  isSeed?: boolean;
}

export interface ApkAppItem {
  id: string;
  slug: string;
  name: string;
  version: string;
  size: string;
  packageName: string;
  description: string;
  fileName: string;
  iconTheme: ApkIconTheme;
  authorId: string;
  isPublished: boolean;
  localBlobUrl?: string;
  isSeed?: boolean;
}

export interface WebsiteItem {
  id: string;
  title: string;
  url: string;
  category: string;
  description: string;
  techStack?: string;
  authorId: string;
  isPublished: boolean;
  isSeed?: boolean;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: GroundingSource[];
  modelUsed?: string;
}

export interface CommentItem {
  id: string;
  targetId: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface EngagementEntry {
  likes: number;
  userLikes?: number;
  comments: CommentItem[];
}

export type EngagementMap = Record<string, EngagementEntry>;

export interface CmsCollectionState {
  posts: PostItem[];
  formulas: FormulaItem[];
  apps: ApkAppItem[];
  websites: WebsiteItem[];
  islamicResources: IslamicResource[];
  heroSlides: HeroSlide[];
  islamicSlides: IslamicSpotlightSlide[];
  overrides: Record<string, Record<string, Record<string, unknown>>>;
  deletedIds: Record<string, string[]>;
}
