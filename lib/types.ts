import type { LinkDraft } from "@/lib/companies/links";

type HttpUrl = `http://${string}` | `https://${string}`;

export type Article = {

    id: number;
    title: string;
    source_link: HttpUrl;
    published_at: string;
    company_id: number;
    tags: string[];
};

export type Company = {
    id: number;
    company_name: string;
    industry_types: string[];
    summary: string;
    tags: string[];
};

export type EntryStatus = "draft" | "published" | "archived";

export type Tag = {
  id: number;
  name: string;
  /** Hex code; empty for tags made before colors could be picked. */
  color?: string | null;
};

export type CompanyOption = {
  id: number;
  name: string;
};

export type EntryInput = {
  headline: string;
  summary: string;
  source_link: string;
  date: string;
  company_id: number | null;
  is_pinned: boolean;
  tag_ids: number[];
  /** Other articles and documents to cite besides source_link. */
  related_links: LinkDraft[];
};

export const EMPTY_ENTRY: EntryInput = {
  headline: "",
  summary: "",
  source_link: "",
  date: "",
  company_id: null,
  is_pinned: false,
  tag_ids: [],
  related_links: [],
};

export type EntryRecord = EntryInput & {
  id: number;
  status: EntryStatus;
};
