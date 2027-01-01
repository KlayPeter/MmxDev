export type ThemePreference = 'light' | 'system' | 'dark';

export interface Project {
  id: string;
  title: string;
  subtitle?: string;
  domain?: string;
  year?: string;
  featured?: boolean;
  description: string;
  coverImage: string;
  tags: string[];
  situation?: string;
  task?: string;
  action?: string;
  result?: string;
  githubUrl?: string;
  githubUrlServer?: string;
  liveUrl?: string;
  category: 'AI' | 'Web' | 'Mobile' | 'OpenSource';
  iconKind?: 'ai' | 'agent' | 'rpg' | 'note' | 'chat' | 'cloud' | 'cms' | 'nav' | 'grid';
}

export type ArticleSection = 'blog' | 'life';

export interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string;
  date: string; // YYYY-MM-DD
  year: string;
  section: ArticleSection;
  category: string;
  tags: string[];
  content: string;
  readingMinutes?: number;
  mood?: string;
  location?: string;
  repoUrl?: string;
  liveUrl?: string;
  localPath?: string;
  isArchive?: boolean;
  fromLegacy?: boolean;
  isMock?: boolean;
  isLocalDraft?: boolean;
  globKey?: string;
  thumbVariant?: 'dots' | 'grid' | 'waves' | 'blocks' | 'rings' | 'prism';
}

export type MemoCategory = '灵感' | '开发日志' | '折腾' | '生活';

export interface Memo {
  id: string;
  content: string;
  createdAt: string; // ISO string
  category: MemoCategory;
  tags: string[];
  pinned?: boolean;
  isMock?: boolean;
}

export type MediaCategory = '全部' | '桌面与工位' | '城市光影' | '设计灵感' | 'AI 视觉' | '日常随拍';

export interface MediaPhoto {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  category: Exclude<MediaCategory, '全部'>;
  location: string;
  date: string;
  camera: string;
  specs: string;
  aspect: 'landscape' | 'portrait' | 'square';
  accentColor: string;
  isMock?: boolean;
  isUserAdded?: boolean;
}

export interface VinylTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: string;
  mood: string;
  palette: [string, string, string];
  note: string;
}

export interface BookItem {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  category: string;
  spineColor: string;
  textColor: string;
  thickness: number;
  height: number;
  rating: number;
  takeaway: string;
}

export interface ExperienceItem {
  id: string;
  org: string;
  role: string;
  period: string;
  summary: string;
  url?: string;
  badge?: string;
}

export interface AISkill {
  id: string;
  title: string;
  description: string;
  icon: unknown;
}

/** @deprecated Legacy type preserved for backward compatibility */
export interface Blog {
  id: string;
  title: string;
  summary: string;
  coverImage: string;
  date: string;
  tags: string[];
  url?: string;
  content?: string;
}

/** @deprecated Legacy type preserved for backward compatibility */
export interface Note {
  id: string;
  title: string;
  summary: string;
  date: string;
  category: string;
  url?: string;
}

/**
 * 统一内容存储适配器接口
 * 当前默认走 LocalStorage + 内置 Mock/Markdown；
 * 后续接入 Express / NestJS / Supabase 后端时，只需实现该接口替换即可。
 */
export interface ContentRepository {
  getMemos(): Memo[];
  saveMemo(memo: Omit<Memo, 'id' | 'createdAt'>): Memo;
  updateMemo(id: string, patch: Partial<Memo>): Memo[];
  deleteMemo(id: string): Memo[];

  getDraftArticles(): Article[];
  saveDraftArticle(article: Omit<Article, 'id' | 'slug' | 'year'>): Article;
  deleteDraftArticle(id: string): Article[];

  getUserPhotos(): MediaPhoto[];
  saveUserPhoto(photo: Omit<MediaPhoto, 'id'>): MediaPhoto;
  deleteUserPhoto(id: string): MediaPhoto[];
}
