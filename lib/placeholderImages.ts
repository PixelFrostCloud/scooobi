const PLACEHOLDER_IMAGE_COUNT = 16;

export function getPlaceholderImage(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }

  const imageNumber = (hash % PLACEHOLDER_IMAGE_COUNT) + 1;
  return `/assets/images/cover-${imageNumber}.jpg`;
}
