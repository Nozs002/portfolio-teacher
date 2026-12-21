export interface PortfolioEntry {
  revision_id: string;
  section: string;
  title: string;
  summary: string;
  body_markdown: string;
  assets: { kind: string; url: string; metadata: Record<string, string> }[];
}
