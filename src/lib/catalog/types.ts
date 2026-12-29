export type CatalogType = "skill" | "plugin";
export type CatalogStatus = "draft" | "published" | "suspended";
export type IntegrationStatus = "active" | "demo" | "experimental" | "coming_soon";
export type CompatibilityStatus = "verified" | "supported" | "experimental" | "not_supported" | "coming_soon";

export type CompatibilityEntry = {
  client: string;
  status: CompatibilityStatus;
  testedVersion?: string;
  notes?: string;
};

export type CatalogItem = {
  id: string;
  slug: string;
  type: CatalogType;
  name: string;
  short_description: string;
  description: string;
  category: string;
  tags: string[];
  version: string;
  creator_name: string;
  compatibility: CompatibilityEntry[];
  status: CatalogStatus;
  integration_status: IntegrationStatus;
  instructions_md?: string;
  distribution_method?: string;
  capabilities?: string[];
  permissions?: string[];
  updated_at: string;
  featured?: boolean;
};

export type CatalogQuery = {
  type?: CatalogType;
  query?: string;
  category?: string;
};
