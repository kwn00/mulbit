/** The same as what Base UI gives with a change of its own, for one that we make. `event` has brought it about. */
export function detailsOf<Details extends { isCanceled: boolean }>(event: Event): Details {
  const details = {
    reason: "none",
    event,
    trigger: undefined,
    isCanceled: false,
    isPropagationAllowed: false,
    cancel: () => void (details.isCanceled = true),
    allowPropagation: () => void (details.isPropagationAllowed = true),
    preventUnmountOnClose() {},
  };
  return details as unknown as Details;
}
