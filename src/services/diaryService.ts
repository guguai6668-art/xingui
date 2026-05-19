import { supabase } from "./supabase";
import type { 日记条目, 新建日记入参, 更新日记入参 } from "../types/diary";

const 表名 = "diary_entries";

function 转换行到日记(row: any): 日记条目 {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.date,
    type: row.type,
    content: row.content,
    images: row.images ?? [],
    stickers: row.stickers ?? [],
    questionId: row.question_id ?? undefined,
    category: row.category ?? undefined,
    mood: row.mood ?? undefined,
    createdAt: Number(row.created_at ?? Date.now()),
    updatedAt: Number(row.updated_at ?? Date.now()),
  };
}

function 转换入参到行(data: 新建日记入参 | 更新日记入参) {
  return {
    user_id: (data as 新建日记入参).userId,
    date: data.date,
    type: data.type,
    content: data.content,
    images: data.images,
    stickers: data.stickers,
    question_id: data.questionId,
    category: data.category,
    mood: data.mood,
    updated_at: Date.now(),
  };
}

/** 新建日记 */
export async function 新建日记(data: 新建日记入参): Promise<日记条目> {
  const payload = {
    ...转换入参到行(data),
    created_at: Date.now(),
  };

  const { data: row, error } = await supabase
    .from(表名)
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    throw new Error(`新建日记失败：${error.message}`);
  }

  return 转换行到日记(row);
}

/** 根据 id 获取日记 */
export async function 获取日记详情(id: string): Promise<日记条目 | null> {
  const { data, error } = await supabase
    .from(表名)
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(`获取日记详情失败：${error.message}`);
  }

  return data ? 转换行到日记(data) : null;
}

/** 获取指定用户某日的全部日记 */
export async function 获取用户某日日记(userId: string, date: string): Promise<日记条目[]> {
  const { data, error } = await supabase
    .from(表名)
    .select("*")
    .eq("user_id", userId)
    .eq("date", date)
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(`获取日记列表失败：${error.message}`);
  }

  return (data ?? []).map(转换行到日记);
}

/** 获取指定用户日期区间的日记（含边界） */
export async function 获取用户区间日记(
  userId: string,
  startDate: string,
  endDate: string
): Promise<日记条目[]> {
  const { data, error } = await supabase
    .from(表名)
    .select("*")
    .eq("user_id", userId)
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: true })
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(`获取区间日记失败：${error.message}`);
  }

  return (data ?? []).map(转换行到日记);
}

/** 获取指定用户全部日记 */
export async function 获取用户全部日记(userId: string): Promise<日记条目[]> {
  const { data, error } = await supabase
    .from(表名)
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: false })
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(`获取全部日记失败：${error.message}`);
  }

  return (data ?? []).map(转换行到日记);
}

/** 更新日记 */
export async function 更新日记(id: string, patch: 更新日记入参): Promise<日记条目> {
  const payload = 转换入参到行(patch);

  const { data, error } = await supabase
    .from(表名)
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(`更新日记失败：${error.message}`);
  }

  return 转换行到日记(data);
}

/** 删除日记 */
export async function 删除日记(id: string): Promise<void> {
  const { error } = await supabase.from(表名).delete().eq("id", id);

  if (error) {
    throw new Error(`删除日记失败：${error.message}`);
  }
}

// 英文别名（兼容历史代码）
export const createDiary = 新建日记;
export const getDiaryDetail = 获取日记详情;
export const getDiariesByDate = 获取用户某日日记;
export const getDiariesByRange = 获取用户区间日记;
export const getAllDiariesByUser = 获取用户全部日记;
export const updateDiary = 更新日记;
export const deleteDiary = 删除日记;
