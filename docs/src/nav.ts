/** The one list of what is on the site, in reading order. Titles come from the pages themselves. */
export interface NavGroup {
  title?: string;
  pages: string[];
}
export interface NavSection {
  id: string;
  title: string;
  groups: NavGroup[];
}

export const NAV: NavSection[] = [
  {
    id: "get-started",
    title: "Get Started",
    groups: [
      { pages: ["introduction", "installation", "theming", "tailwind", "css-only", "browser-support"] },
    ],
  },
  {
    id: "foundations",
    title: "Foundations",
    groups: [
      { pages: ["foundations"] },
      { title: "Glass", pages: ["material", "refraction", "adaptivity", "tinting", "glass-layout"] },
      { title: "Tokens", pages: ["design-token", "color", "typography", "spacing", "radius", "elevation", "motion"] },
      { title: "Principles", pages: ["state", "inclusive-design", "writing"] },
    ],
  },
  {
    id: "components",
    title: "Components",
    groups: [
      { pages: ["components"] },
      { title: "Foundation", pages: ["glass-surface", "glass-group", "text", "stack", "divider", "icon", "visually-hidden"] },
      { title: "Actions", pages: ["action-button", "toggle-button", "floating-action-button", "chip", "button-group"] },
      {
        title: "Inputs",
        pages: ["field", "text-field", "text-area", "search-field", "checkbox", "radio-group", "switch", "slider", "segmented-control", "select", "combobox", "date-field", "calendar", "quantity-picker"],
      },
      { title: "Navigation", pages: ["tabs", "bottom-navigation", "top-navigation", "toolbar", "sidebar", "scroll-edge", "pagination"] },
      { title: "Overlays", pages: ["dialog", "alert-dialog", "bottom-sheet", "menu", "popover", "tooltip", "snackbar"] },
      { title: "Display", pages: ["card", "list", "avatar", "badge", "notification-badge", "accordion"] },
      { title: "Feedback", pages: ["callout", "skeleton", "progress-circle", "progress-bar", "result-section"] },
    ],
  },
  { id: "ai", title: "AI", groups: [{ pages: ["ai"] }] },
  { id: "updates", title: "Updates", groups: [{ pages: ["changelog"] }] },
];

export const ORDER = NAV.flatMap((section) => section.groups.flatMap((group) => group.pages.map((slug) => ({ slug, section, group }))));
