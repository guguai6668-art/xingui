import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "../services/supabase";
import type { DiaryEntry } from "../types/diary";
import { 获取用户区间日记 } from "../services/diaryService";
import { 获取心情颜色, MOOD_OPTIONS } from "../utils/moodColors";

function pad2(num: number) {
  return `${num}`.padStart(2, "0");
}

function 获取月份边界(date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const start = `${year}-${pad2(month + 1)}-01`;
  const endDay = new Date(year, month + 1, 0).getDate();
  const end = `${year}-${pad2(month + 1)}-${pad2(endDay)}`;
  return { start, end, year, month, endDay };
}

const 周标题 = ["日", "一", "二", "三", "四", "五", "六"];

type 月历格子 =
  | { 类型: "空白"; key: string }
  | { 类型: "日期"; key: string; date: string; day: number; mood?: string; color: string };

export default function StatsScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const 底部留白 = 110 + insets.bottom;
  const [当前用户ID, set当前用户ID] = useState<string | null>(null);
  const [当前月份锚点, set当前月份锚点] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [记录列表, set记录列表] = useState<DiaryEntry[]>([]);
  const [当前选中日期, set当前选中日期] = useState<string | null>(null);
  const [提示, set提示] = useState("");

  const 月份边界 = useMemo(() => 获取月份边界(当前月份锚点), [当前月份锚点]);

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
    const 拉取月历 = async () => {
      if (!当前用户ID) {
        set记录列表([]);
        return;
      }
      try {
        const rows = await 获取用户区间日记(当前用户ID, 月份边界.start, 月份边界.end);
        set记录列表(rows);
        set当前选中日期(null);
        set提示("");
      } catch (err) {
        set提示(err instanceof Error ? err.message : "统计数据加载失败");
      }
    };

    void 拉取月历();
  }, [当前用户ID, 月份边界.start, 月份边界.end]);

  const 每天心情映射 = useMemo(() => {
    const map: Record<string, string> = {};
    记录列表
      .filter((item) => item.type === "question")
      .forEach((item) => {
      if (!map[item.date] && item.mood) {
        map[item.date] = item.mood;
      }
      });
    return map;
  }, [记录列表]);

  const 月历格子 = useMemo(() => {
    const firstDay = new Date(月份边界.year, 月份边界.month, 1).getDay();
    const cells: 月历格子[] = [];

    for (let i = 0; i < firstDay; i += 1) {
      cells.push({ 类型: "空白", key: `blank-start-${i}` });
    }

    Array.from({ length: 月份边界.endDay }).forEach((_, idx) => {
      const day = idx + 1;
      const date = `${月份边界.year}-${pad2(月份边界.month + 1)}-${pad2(day)}`;
      const mood = 每天心情映射[date];
      cells.push({
        类型: "日期",
        key: date,
        date,
        day,
        mood,
        color: mood ? 获取心情颜色(mood) : "#EFE8DD",
      });
    });

    while (cells.length % 7 !== 0) {
      cells.push({ 类型: "空白", key: `blank-end-${cells.length}` });
    }
    return cells;
  }, [月份边界.endDay, 月份边界.month, 月份边界.year, 每天心情映射]);

  const 当前选中日记 = useMemo(() => {
    if (!当前选中日期) {
      return [];
    }
    return 记录列表.filter((item) => item.date === 当前选中日期);
  }, [当前选中日期, 记录列表]);

  const 情绪反馈文案 = useMemo(() => {
    const 心情记录 = 记录列表.filter((item) => item.type === "question" && item.mood);
    if (心情记录.length === 0) {
      return "本月还没有“成长”心情记录，先去回答一条每日一问吧。";
    }
    const good = 心情记录.filter((item) => item.mood === "😊").length;
    const bad = 心情记录.filter((item) => item.mood === "😔" || item.mood === "😡").length;
    if (good > bad) {
      return "最近状态不错呀，继续保持这份轻盈。";
    }
    if (bad > good) {
      return "辛苦了，这个月不容易。试着对自己说一句“没关系”吧。";
    }
    return "生活有起有落，这就是真实的你。";
  }, [记录列表]);

  const 心情统计 = useMemo(() => {
    const total = 记录列表.filter((item) => item.type === "question" && item.mood).length;
    const counts = MOOD_OPTIONS.map((emoji) => ({
      emoji,
      count: 记录列表.filter((item) => item.type === "question" && item.mood === emoji).length,
    }));
    return { total, counts };
  }, [记录列表]);

  const 切换月份 = (偏移: number) => {
    set当前月份锚点((prev) => new Date(prev.getFullYear(), prev.getMonth() + 偏移, 1));
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={[styles.root, { paddingBottom: 底部留白 }]}>
        <Text style={styles.title}>统计 · 心情月历</Text>

        <View style={styles.card}>
          <View style={styles.monthHeader}>
            <Pressable style={styles.monthNavBtn} onPress={() => 切换月份(-1)}>
              <Text style={styles.monthNavText}>上月</Text>
            </Pressable>
            <Text style={styles.monthText}>{`${月份边界.year}年${月份边界.month + 1}月`}</Text>
            <Pressable style={styles.monthNavBtn} onPress={() => 切换月份(1)}>
              <Text style={styles.monthNavText}>下月</Text>
            </Pressable>
          </View>
          <View style={styles.weekHeader}>
            {周标题.map((w) => (
              <Text key={w} style={styles.weekHeaderText}>
                {w}
              </Text>
            ))}
          </View>
          <View style={styles.grid}>
            {月历格子.map((cell) => (
              cell.类型 === "空白" ? (
                <View key={cell.key} style={styles.gridCellBlank} />
              ) : (
                <Pressable
                  key={cell.key}
                  style={[
                    styles.gridCell,
                    { backgroundColor: cell.color },
                    当前选中日期 === cell.date && styles.gridCellActive,
                  ]}
                  onPress={() => {
                    set当前选中日期(cell.date);
                    navigation.navigate("记录", { selectedDate: cell.date });
                  }}
                >
                  <Text style={styles.gridText}>{cell.day}</Text>
                </Pressable>
              )
            ))}
          </View>
          <View style={styles.legendRow}>
            {MOOD_OPTIONS.map((emoji) => (
              <View key={emoji} style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: 获取心情颜色(emoji) }]} />
                <Text style={styles.legendText}>{emoji}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.feedback}>{情绪反馈文案}</Text>
          {提示 ? <Text style={styles.hint}>{提示}</Text> : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.detailTitle}>本月心情分布（每日一问）</Text>
          {心情统计.total === 0 ? (
            <Text style={styles.emptyText}>暂无心情数据</Text>
          ) : (
            <View style={styles.statsWrap}>
              {心情统计.counts.map((item) => {
                const ratio = Math.round((item.count / 心情统计.total) * 100);
                return (
                  <View key={item.emoji} style={styles.statsRow}>
                    <Text style={styles.statsLabel}>{item.emoji}</Text>
                    <View style={styles.statsBarBg}>
                      <View style={[styles.statsBarFill, { width: `${ratio}%`, backgroundColor: 获取心情颜色(item.emoji) }]} />
                    </View>
                    <Text style={styles.statsValue}>{item.count}次</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.detailTitle}>
            {当前选中日期 ? `${当前选中日期} 的日记` : "点击上方色块查看当天日记"}
          </Text>
          {当前选中日期 && 当前选中日记.length === 0 ? (
            <Text style={styles.emptyText}>这一天还没有记录。</Text>
          ) : null}
          {当前选中日记.map((item) => (
            <View key={item.id} style={styles.diaryItem}>
              <Text style={styles.diaryMood}>{item.mood ?? "😐"}</Text>
              <Text numberOfLines={4} style={styles.diaryContent}>{item.content}</Text>
            </View>
          ))}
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
    marginBottom: 12,
  },
  monthText: {
    color: "#8A6F3C",
    fontSize: 16,
    fontWeight: "700",
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  monthNavBtn: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D5C3A1",
    backgroundColor: "#FFF8EE",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  monthNavText: {
    color: "#8A6F3C",
    fontSize: 12,
    fontWeight: "600",
  },
  weekHeader: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekHeaderText: {
    width: "14.285%",
    textAlign: "center",
    color: "#9D8A67",
    fontSize: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 10,
  },
  gridCell: {
    width: "14.285%",
    aspectRatio: 1,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
    padding: 2,
  },
  gridCellBlank: {
    width: "14.285%",
    aspectRatio: 1,
    marginBottom: 6,
  },
  gridCellActive: {
    borderWidth: 2,
    borderColor: "#8A6F3C",
  },
  gridText: {
    color: "#6F5324",
    fontSize: 11,
    fontWeight: "700",
  },
  feedback: {
    color: "#6F634C",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 2,
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    marginTop: 2,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 4,
  },
  legendText: {
    fontSize: 12,
    color: "#6F634C",
  },
  hint: {
    marginTop: 8,
    color: "#8A6F3C",
    fontSize: 13,
  },
  detailTitle: {
    color: "#8A6F3C",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },
  emptyText: {
    color: "#9D8A67",
    fontSize: 13,
  },
  diaryItem: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    backgroundColor: "#FFFDF9",
    padding: 10,
    marginBottom: 8,
  },
  diaryMood: {
    fontSize: 18,
    marginBottom: 4,
  },
  diaryContent: {
    color: "#4E4639",
    fontSize: 13,
    lineHeight: 19,
  },
  statsWrap: {
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  statsLabel: {
    width: 28,
    fontSize: 16,
  },
  statsBarBg: {
    flex: 1,
    height: 10,
    borderRadius: 999,
    backgroundColor: "#EEE4D3",
    overflow: "hidden",
    marginRight: 8,
  },
  statsBarFill: {
    height: "100%",
    borderRadius: 999,
  },
  statsValue: {
    width: 44,
    textAlign: "right",
    color: "#6F634C",
    fontSize: 12,
  },
});
