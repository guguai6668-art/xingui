import React, { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "../services/supabase";
import { useDiaryStore } from "../stores/useDiaryStore";
import { DAILY_QUESTIONS, 获取今日问题 } from "../utils/questions";
import { 获取心情颜色, MOOD_OPTIONS, type MoodEmoji } from "../utils/moodColors";
import type { DiaryEntry } from "../types/diary";

const 分类标签 = ["工作", "关系", "情绪", "灵感", "生活"];

function 今天日期() {
  return new Date().toISOString().slice(0, 10);
}

export default function GrowthScreen() {
  const insets = useSafeAreaInsets();
  const 底部留白 = 110 + insets.bottom;
  const 当前日期 = 今天日期();

  const addDiary = useDiaryStore((state) => state.addDiary);
  const updateDiary = useDiaryStore((state) => state.updateDiary);
  const getDiariesByDate = useDiaryStore((state) => state.getDiariesByDate);
  const diariesByDate = useDiaryStore((state) => state.diariesByDate);
  const isLoading = useDiaryStore((state) => state.isLoading);

  const [当前用户ID, set当前用户ID] = useState<string | null>(null);
  const [答案文本, set答案文本] = useState("");
  const [当前分类, set当前分类] = useState("情绪");
  const [当前心情, set当前心情] = useState<MoodEmoji>("😊");
  const [编辑ID, set编辑ID] = useState<string | null>(null);
  const [提示, set提示] = useState("");

  const 今日问题 = useMemo(() => 获取今日问题(当前日期), [当前日期]);
  const questionId = useMemo(() => {
    const index = DAILY_QUESTIONS.findIndex((q) => q === 今日问题);
    return index >= 0 ? `q_${index + 1}` : "q_custom";
  }, [今日问题]);

  const 缓存键 = `${当前用户ID ?? "anonymous"}_${当前日期}`;
  const 当天记录 = diariesByDate[缓存键] ?? [];

  useEffect(() => {
    const 初始化用户 = async () => {
      const { data } = await supabase.auth.getUser();
      set当前用户ID(data.user?.id ?? null);
    };
    void 初始化用户();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      set当前用户ID(session?.user?.id ?? null);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!当前用户ID) {
      return;
    }
    void getDiariesByDate(当前用户ID, 当前日期);
  }, [当前用户ID, 当前日期, getDiariesByDate]);

  useEffect(() => {
    const 已有每日一问 = 当天记录.find((item) => item.type === "question");
    if (!已有每日一问) {
      set编辑ID(null);
      set答案文本("");
      return;
    }

    set编辑ID(已有每日一问.id);
    set答案文本(已有每日一问.content);
    set当前分类(已有每日一问.category ?? "情绪");
    set当前心情((已有每日一问.mood as MoodEmoji) ?? "😊");
  }, [当天记录]);

  const 保存每日一问 = async () => {
    if (!当前用户ID) {
      set提示("请先登录后再保存");
      return;
    }
    if (!答案文本.trim()) {
      set提示("先写下你的回答再保存");
      return;
    }

    try {
      if (编辑ID) {
        await updateDiary(编辑ID, {
          content: 答案文本.trim(),
          category: 当前分类,
          mood: 当前心情,
          questionId,
          date: 当前日期,
          type: "question",
        });
        set提示("每日一问已更新");
      } else {
        await addDiary({
          userId: 当前用户ID,
          date: 当前日期,
          type: "question",
          content: 答案文本.trim(),
          images: [],
          stickers: [],
          questionId,
          category: 当前分类,
          mood: 当前心情,
        });
        set提示("每日一问已保存");
      }
      await getDiariesByDate(当前用户ID, 当前日期);
    } catch (err) {
      set提示(err instanceof Error ? err.message : "保存失败");
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={[styles.root, { paddingBottom: 底部留白 }]}>
        <Text style={styles.title}>成长 · 每日一问</Text>

        <View style={styles.card}>
          <Text style={styles.dateText}>{当前日期}</Text>
          <Text style={styles.questionText}>{今日问题}</Text>

          <TextInput
            value={答案文本}
            onChangeText={set答案文本}
            multiline
            placeholder="写下你的回答，让今天留下一点温度..."
            placeholderTextColor="#9D8A67"
            style={styles.answerInput}
            textAlignVertical="top"
          />

          <Text style={styles.sectionTitle}>分类标签</Text>
          <View style={styles.tagWrap}>
            {分类标签.map((tag) => (
              <Pressable
                key={tag}
                onPress={() => set当前分类(tag)}
                style={[styles.tag, 当前分类 === tag && styles.tagActive]}
              >
                <Text style={[styles.tagText, 当前分类 === tag && styles.tagTextActive]}>
                  #{tag}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.sectionTitle}>今日心情</Text>
          <View style={styles.moodRow}>
            {MOOD_OPTIONS.map((emoji) => {
              const active = 当前心情 === emoji;
              return (
                <Pressable
                  key={emoji}
                  onPress={() => set当前心情(emoji)}
                  style={[
                    styles.moodBtn,
                    active && {
                      backgroundColor: 获取心情颜色(emoji),
                      borderColor: "#8A6F3C",
                    },
                  ]}
                >
                  <Text style={styles.moodText}>{emoji}</Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable style={styles.saveBtn} onPress={保存每日一问} disabled={isLoading}>
            <Text style={styles.saveBtnText}>{isLoading ? "保存中..." : 编辑ID ? "更新回答" : "保存回答"}</Text>
          </Pressable>

          {提示 ? <Text style={styles.hint}>{提示}</Text> : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FDFBF7",
  },
  root: {
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#8A6F3C",
    marginBottom: 10,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
    backgroundColor: "#FAF3E9",
    padding: 14,
  },
  dateText: {
    color: "#9D8A67",
    fontSize: 12,
    marginBottom: 6,
  },
  questionText: {
    color: "#4E4639",
    fontSize: 17,
    lineHeight: 25,
    marginBottom: 12,
    fontWeight: "600",
  },
  answerInput: {
    minHeight: 150,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    backgroundColor: "#FFFDF9",
    padding: 12,
    color: "#4E4639",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    color: "#8A6F3C",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  tagWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 12,
  },
  tag: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    backgroundColor: "#FFFDF9",
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  tagActive: {
    backgroundColor: "#F2C57E",
    borderColor: "#8A6F3C",
  },
  tagText: {
    color: "#8A6F3C",
    fontSize: 12,
  },
  tagTextActive: {
    color: "#6F5324",
    fontWeight: "700",
  },
  moodRow: {
    flexDirection: "row",
    marginBottom: 14,
  },
  moodBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  moodText: {
    fontSize: 20,
  },
  saveBtn: {
    borderRadius: 14,
    backgroundColor: "#F2C57E",
    paddingVertical: 12,
    alignItems: "center",
  },
  saveBtnText: {
    color: "#6F5324",
    fontSize: 15,
    fontWeight: "700",
  },
  hint: {
    marginTop: 8,
    color: "#8A6F3C",
    fontSize: 13,
  },
});
