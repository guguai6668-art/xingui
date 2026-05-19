export const MOOD_COLOR_MAP = {
  "😊": "#FFB7B2",
  "😐": "#E2D5E6",
  "😔": "#AEC6CF",
  "😡": "#FF9A8B",
  "😴": "#FDD998",
} as const;

export type MoodEmoji = keyof typeof MOOD_COLOR_MAP;

export const MOOD_OPTIONS: MoodEmoji[] = ["😊", "😐", "😔", "😡", "😴"];

export function 获取心情颜色(mood?: string): string {
  if (!mood) {
    return "#E2D5E6";
  }
  return MOOD_COLOR_MAP[mood as MoodEmoji] ?? "#E2D5E6";
}
