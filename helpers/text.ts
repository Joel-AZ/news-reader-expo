const WORDS_PER_MINUTE = 220;

export const calculateReadTime = (content?: string | null): number => {
  if (!content) return 1;
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
};
