/**
 * `@zerpto/ui/extension-kit`: UI helpers every extension (federated frontend) repeats: filters kept
 * in the URL, one-shot notices and dates. Nothing about the API: calls, results and API errors stay
 * in each extension. Not shared through federation: each extension bundles its own copy, so
 * nothing here may hold state another extension relies on.
 */
export { formatDate, today } from "./dates";
export { announce, setFlash, takeFlash } from "./flash";
export { useUrlFlag, useUrlParam, useUrlText, type UrlState } from "./url";
