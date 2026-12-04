export const slugify = (s: string) =>
  s.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const randomSuffix = () => Math.random().toString(36).slice(2, 7);
