import { literalFilters } from "../../generated/filters.ts";
import type { StyleObject } from "../../recipe/define.ts";

/**
 * Safari before 18 knows the filter only with its prefix, and there it does not read variables.
 * It gets the same values written out. View transitions came with the same version, and asking for them
 * keeps the question as it is: Lightning CSS adds the prefix to one for `backdrop-filter` itself.
 */
export const oldSafari = (name: keyof typeof literalFilters): StyleObject => ({
  "@supports (-webkit-backdrop-filter:blur(1px)) and (not (view-transition-name:none))": {
    "@media not (prefers-contrast: more)": {
      WebkitBackdropFilter: literalFilters[name].light,
      ':where([data-mulbit-theme="dark"]) &': { WebkitBackdropFilter: literalFilters[name].dark },
      "@media (prefers-color-scheme: dark)": {
        ':where(:root:not([data-mulbit-theme="light"])) &': { WebkitBackdropFilter: literalFilters[name].dark },
      },
    },
  },
});
