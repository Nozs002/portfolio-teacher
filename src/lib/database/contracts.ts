export type ContentKind = 'profile' | 'project' | 'experience' | 'achievement' | 'result' | 'sample';
export type PortfolioSlug = 'overview' | 'teaching';
export type SectionKey = 'profile' | 'projects' | 'experience' | 'achievements' | 'results' | 'samples';

export interface LocalizedContent {
  title: string;
  summary: string;
  body: string;
}

export interface ExternalAssetInput {
  kind: 'image' | 'video' | 'pdf' | 'product';
  url: string;
  label_vi: string;
  label_en: string;
  alt_vi: string;
  alt_en: string;
}

export interface RevisionResult {
  item_id: string;
  revision_id: string;
  revision_number: number;
}

export interface PortfolioDraftConfig {
  entries: { section: SectionKey; revision_id: string }[];
}

export interface PublishTarget {
  portfolio_id: string;
  expected_release_id: string | null;
  expected_draft_version: number;
}

export interface PublishResult {
  portfolio_id: string;
  release_id: string;
}

// SQLSTATE -> API mapping for the API integration phase. Database routines are
// the enforcement boundary; these types alone do not validate untrusted input.
export const databaseErrorStatus = {
  '42501': 403,
  '40001': 409,
  '22023': 400,
  '22P02': 400,
  '23514': 400,
  P0002: 404,
} as const;
