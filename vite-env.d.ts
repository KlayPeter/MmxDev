/// <reference types="vite/client" />

declare module 'virtual:mmx-articles-meta' {
  export interface VirtualArticleMeta {
    slug: string;
    globKey: string;
    title: string;
    summary: string;
    date: string;
    year: string;
    section: 'blog' | 'life';
    category: string;
    tags: string[];
    readingMinutes: number;
    mood?: string;
    location?: string;
    repoUrl?: string;
    liveUrl?: string;
    localPath?: string;
    isArchive: boolean;
    fromLegacy: boolean;
    isMock: boolean;
  }

  const articlesMeta: VirtualArticleMeta[];
  export default articlesMeta;
}
