export const DAILY_QUESTIONS = [
  "今天有什么小事让你心头一软？",
  "如果今天是一部电影，它的名字会是什么？",
  "你最近一次感到骄傲是因为什么？",
  "今天你学到了什么新东西？",
  "闭上眼睛，此刻脑海里出现的第一个画面是什么？",
  "今天你最想感谢的人是谁？为什么？",
  "今天最消耗你精力的事情是什么？",
  "如果把今天画成一种颜色，会是什么？",
  "此刻你最需要对自己说的一句话是什么？",
  "今天你做过最温柔的一件事是什么？",
];

export function 随机抽取问题(问题库: string[] = DAILY_QUESTIONS): string {
  if (问题库.length === 0) {
    return "今天想写点什么？";
  }
  const randomIndex = Math.floor(Math.random() * 问题库.length);
  return 问题库[randomIndex];
}

export function 获取今日问题(
  date: string = new Date().toISOString().slice(0, 10),
  问题库: string[] = DAILY_QUESTIONS
): string {
  if (问题库.length === 0) {
    return "今天想写点什么？";
  }
  const seed = Array.from(date).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const index = seed % 问题库.length;
  return 问题库[index];
}
