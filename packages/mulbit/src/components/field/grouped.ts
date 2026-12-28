/** Groups in the order in which they first come up. Options without one stay in their places between them. */
export function grouped<Option extends { group?: string | undefined }>(options: readonly Option[]): Array<{ label: string | undefined; options: Option[] }> {
  const groups: Array<{ label: string | undefined; options: Option[] }> = [];
  for (const option of options) {
    const last = groups[groups.length - 1];
    const group = option.group ? groups.find((each) => each.label === option.group) : last?.label ? undefined : last;
    if (group) group.options.push(option);
    else groups.push({ label: option.group, options: [option] });
  }
  return groups;
}
