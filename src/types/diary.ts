export type 记录类型 = "free" | "question";

export interface 贴纸数据 {
  id: string;
  uri: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
}

export interface 日记条目 {
  id: string;
  userId: string;
  date: string;
  type: 记录类型;
  content: string;
  images: string[];
  stickers: 贴纸数据[];
  questionId?: string;
  category?: string;
  mood?: string;
  createdAt: number;
  updatedAt: number;
}

export type 新建日记入参 = Omit<日记条目, "id" | "createdAt" | "updatedAt">;
export type 更新日记入参 = Partial<Omit<日记条目, "id" | "userId" | "createdAt">>;

// 英文别名（兼容历史代码）
export type DiaryType = 记录类型;
export type StickerData = 贴纸数据;
export type DiaryEntry = 日记条目;
export type CreateDiaryInput = 新建日记入参;
export type UpdateDiaryInput = 更新日记入参;
