import { create } from "zustand";
import type { CreateDiaryInput, DiaryEntry, UpdateDiaryInput } from "../types/diary";
import { 新建日记, 更新日记, 获取用户某日日记, 删除日记 } from "../services/diaryService";

type 日记缓存 = Record<string, DiaryEntry[]>;

interface DiaryStore {
  diariesByDate: 日记缓存;
  isLoading: boolean;
  error: string | null;
  addDiary: (input: CreateDiaryInput) => Promise<DiaryEntry>;
  updateDiary: (id: string, patch: UpdateDiaryInput) => Promise<DiaryEntry>;
  getDiariesByDate: (userId: string, date: string) => Promise<DiaryEntry[]>;
  removeDiary: (id: string, date: string) => Promise<void>;
  clearError: () => void;
}

function 生成缓存键(userId: string, date: string) {
  return `${userId}_${date}`;
}

export const useDiaryStore = create<DiaryStore>((set, get) => ({
  diariesByDate: {},
  isLoading: false,
  error: null,

  addDiary: async (input) => {
    set({ isLoading: true, error: null });
    try {
      const created = await 新建日记(input);
      const key = 生成缓存键(created.userId, created.date);
      const prev = get().diariesByDate[key] ?? [];

      set((state) => ({
        isLoading: false,
        diariesByDate: {
          ...state.diariesByDate,
          [key]: [created, ...prev],
        },
      }));

      return created;
    } catch (err) {
      const message = err instanceof Error ? err.message : "添加日记失败";
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  updateDiary: async (id, patch) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await 更新日记(id, patch);
      const key = 生成缓存键(updated.userId, updated.date);

      set((state) => {
        const current = state.diariesByDate[key] ?? [];
        const next = current.some((item) => item.id === updated.id)
          ? current.map((item) => (item.id === updated.id ? updated : item))
          : [updated, ...current];

        return {
          isLoading: false,
          diariesByDate: {
            ...state.diariesByDate,
            [key]: next,
          },
        };
      });

      return updated;
    } catch (err) {
      const message = err instanceof Error ? err.message : "更新日记失败";
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  getDiariesByDate: async (userId, date) => {
    set({ isLoading: true, error: null });
    try {
      const rows = await 获取用户某日日记(userId, date);
      const key = 生成缓存键(userId, date);

      set((state) => ({
        isLoading: false,
        diariesByDate: {
          ...state.diariesByDate,
          [key]: rows,
        },
      }));

      return rows;
    } catch (err) {
      const message = err instanceof Error ? err.message : "查询日记失败";
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  removeDiary: async (id, date) => {
    set({ isLoading: true, error: null });
    try {
      await 删除日记(id);

      set((state) => {
        const nextCache: 日记缓存 = {};
        Object.entries(state.diariesByDate).forEach(([key, list]) => {
          if (!key.endsWith(`_${date}`)) {
            nextCache[key] = list;
            return;
          }
          nextCache[key] = list.filter((item) => item.id !== id);
        });

        return {
          isLoading: false,
          diariesByDate: nextCache,
        };
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "删除日记失败";
      set({ isLoading: false, error: message });
      throw err;
    }
  },

  clearError: () => set({ error: null }),
}));
