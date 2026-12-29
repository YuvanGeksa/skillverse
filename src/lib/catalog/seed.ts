import type { CatalogItem } from "./types";

const compatibility = [{ client: "MCP-compatible clients", status: "experimental" as const, notes: "Compatibility has not yet been tested against a named client/version." }];

export const seedCatalog: CatalogItem[] = [
  {
    id: "10000000-0000-4000-8000-000000000001", slug: "product-spec-writer", type: "skill",
    name: "Product Spec Writer", short_description: "Turn rough product ideas into clear, structured requirements.",
    description: "A practical writing skill for shaping product ideas into a clear brief, scope, user stories, and acceptance criteria. It helps teams make assumptions visible before implementation begins.",
    category: "Productivity", tags: ["PRD", "product", "planning"], version: "1.0.0", creator_name: "SkillVerse Team",
    compatibility, status: "published", integration_status: "demo",
    instructions_md: "Start with the product goal, intended users, constraints, and success criteria. Ask for missing critical facts instead of inventing them. Separate MVP scope from later ideas.",
    distribution_method: "Copy instructions", capabilities: ["Draft product briefs", "Write user stories", "Define acceptance criteria"], permissions: [], updated_at: "2026-12-30", featured: true
  },
  {
    id: "10000000-0000-4000-8000-000000000002", slug: "frontend-mentor", type: "skill",
    name: "Frontend Mentor", short_description: "Review UI structure, accessibility, and responsive behavior.",
    description: "A guided frontend review skill that checks page hierarchy, semantic markup, interaction states, keyboard access, and mobile behavior before visual polish.",
    category: "Development", tags: ["frontend", "accessibility", "responsive"], version: "1.0.0", creator_name: "SkillVerse Team",
    compatibility, status: "published", integration_status: "demo",
    instructions_md: "Review the user journey first. Then inspect semantic structure, keyboard interaction, responsive layouts, loading/empty/error states, and only then visual details.",
    distribution_method: "Copy instructions", capabilities: ["UI review", "Accessibility checklist", "Responsive QA"], permissions: [], updated_at: "2026-12-30", featured: true
  },
  {
    id: "10000000-0000-4000-8000-000000000003", slug: "research-scout", type: "skill",
    name: "Research Scout", short_description: "Organize research questions, evidence, and open uncertainties.",
    description: "A research planning skill that separates verified information from interpretation, records sources, and surfaces unanswered questions without overstating confidence.",
    category: "Research", tags: ["research", "sources", "analysis"], version: "1.0.0", creator_name: "SkillVerse Team",
    compatibility, status: "published", integration_status: "demo",
    instructions_md: "Define the research question, prioritize primary sources, record publication dates, distinguish event dates from report dates, and clearly label uncertainty.",
    distribution_method: "Copy instructions", capabilities: ["Research plans", "Evidence tables", "Source quality review"], permissions: [], updated_at: "2026-12-30", featured: true
  },
  {
    id: "20000000-0000-4000-8000-000000000001", slug: "github-toolkit", type: "plugin",
    name: "GitHub Toolkit", short_description: "Repository, issue, and pull-request workflows in one place.",
    description: "A catalog entry for a GitHub integration. The SkillVerse hosted connector is not activated in this starter; repository permissions and supported actions must be reviewed before connection.",
    category: "Developer Tools", tags: ["github", "repositories", "automation"], version: "0.1.0", creator_name: "SkillVerse Team",
    compatibility, status: "published", integration_status: "coming_soon",
    capabilities: ["Inspect repositories", "Review pull requests", "Track issues"], permissions: ["Repository read access", "Write access only when explicitly enabled"], updated_at: "2026-12-30", featured: true
  },
  {
    id: "20000000-0000-4000-8000-000000000002", slug: "notion-workspace", type: "plugin",
    name: "Notion Workspace", short_description: "A future connector for notes, pages, and knowledge bases.",
    description: "A catalog entry for a planned Notion integration. No external Notion API calls are available in this starter.",
    category: "Productivity", tags: ["notion", "notes", "knowledge"], version: "0.1.0", creator_name: "SkillVerse Team",
    compatibility, status: "published", integration_status: "coming_soon",
    capabilities: ["Search pages", "Read selected pages", "Create content after approval"], permissions: ["Workspace access will be requested during setup"], updated_at: "2026-12-30", featured: false
  }
];
