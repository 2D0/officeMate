export function classesOfSlot(html: string, slot: string) {
  const tag = new RegExp(`<[^>]*data-slot="${slot}"[^>]*>`).exec(html)?.[0] ?? "";
  return /class="([^"]*)"/.exec(tag)?.[1]?.split(" ") ?? [];
}

export function classesOfTag(html: string, tag: string) {
  return new RegExp(`<${tag}[^>]*class="([^"]*)"`).exec(html)?.[1]?.split(" ") ?? [];
}
