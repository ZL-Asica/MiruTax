export const inputGroupControlSelector = '[data-slot="input-group-control"]'

/**
 * Focuses the first registered input-group control so addons work for both
 * text inputs and textareas without duplicating selector logic in the component.
 */
export function focusInputGroupControl(root: {
  querySelector: <T extends HTMLElement>(selector: string) => T | null
}) {
  const control = root.querySelector<HTMLElement>(inputGroupControlSelector)

  control?.focus()

  return control
}
