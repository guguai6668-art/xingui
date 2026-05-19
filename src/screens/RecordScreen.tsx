import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  LayoutAnimation,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  UIManager,
  View,
  useWindowDimensions,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import StickerItem from "../components/journal/StickerItem";
import { supabase } from "../services/supabase";
import { useDiaryStore } from "../stores/useDiaryStore";
import type { MoodEmoji } from "../utils/moodColors";
import { 获取心情颜色, MOOD_OPTIONS } from "../utils/moodColors";
import type { DiaryEntry, StickerData } from "../types/diary";

const 顶部书本图标 =
  "https://www.figma.com/api/mcp/asset/cf533609-0055-40e9-b603-8b3592c0bce6";
const 日历标题旁图标 =
  "https://www.figma.com/api/mcp/asset/f45c2295-6535-413e-adef-54413c83a477";
const 默认封面图 =
  "https://www.figma.com/api/mcp/asset/b3836141-998f-4b25-8a90-3c902b023cc6";

const 贴纸素材 = [
  "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/1f31f.png",
  "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/1f338.png",
  "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/1f49b.png",
  "https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/1f381.png",
];

const 卡片圆角 = 16;
const 星期文案 = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const 月历星期简写 = ["日", "一", "二", "三", "四", "五", "六"];

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

function 今天日期() {
  return new Date().toISOString().slice(0, 10);
}

function 格式化日期(date: Date) {
  return date.toISOString().slice(0, 10);
}

function 获取本周日期(dateText: string) {
  const baseDate = new Date(dateText);
  const day = baseDate.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(baseDate);
  monday.setDate(baseDate.getDate() + mondayOffset);

  return Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    return {
      星期: 星期文案[d.getDay()],
      日期: `${d.getDate()}`.padStart(2, "0"),
      完整日期: 格式化日期(d),
    };
  });
}

type 月历格子 =
  | { 类型: "空白" }
  | { 类型: "日期"; 完整日期: string; 日号: number };

/** 生成当月日历网格（含首尾空白格），每格按周日起始 */
function 获取当月日历网格(锚定日期文本: string): 月历格子[] {
  const base = new Date(锚定日期文本);
  const 年 = base.getFullYear();
  const 月 = base.getMonth();
  const 月初 = new Date(年, 月, 1);
  const 月末 = new Date(年, 月 + 1, 0);
  const 月起始星期 = 月初.getDay();
  const 本月天数 = 月末.getDate();

  const 列表: 月历格子[] = [];
  for (let i = 0; i < 月起始星期; i += 1) {
    列表.push({ 类型: "空白" });
  }
  for (let d = 1; d <= 本月天数; d += 1) {
    const cellDate = new Date(年, 月, d);
    列表.push({
      类型: "日期",
      完整日期: 格式化日期(cellDate),
      日号: d,
    });
  }
  while (列表.length % 7 !== 0) {
    列表.push({ 类型: "空白" });
  }
  return 列表;
}

export default function RecordScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const 日历卡片宽 = Math.min(367, width - 32);
  const 底部留白 = 110 + insets.bottom;

  const addDiary = useDiaryStore((state) => state.addDiary);
  const updateDiary = useDiaryStore((state) => state.updateDiary);
  const getDiariesByDate = useDiaryStore((state) => state.getDiariesByDate);
  const removeDiary = useDiaryStore((state) => state.removeDiary);
  const diariesByDate = useDiaryStore((state) => state.diariesByDate);
  const isLoading = useDiaryStore((state) => state.isLoading);

  const [文本内容, set文本内容] = useState("");
  const [图片列表, set图片列表] = useState<string[]>([]);
  const [贴纸列表, set贴纸列表] = useState<StickerData[]>([]);
  const [心情, set心情] = useState<MoodEmoji>("😊");
  const [保存提示, set保存提示] = useState("");
  const [编辑中的日记ID, set编辑中的日记ID] = useState<string | null>(null);
  const [当前用户ID, set当前用户ID] = useState<string | null>(null);
  const [当前日期, set当前日期] = useState(今天日期);
  /** 折叠：仅周视图；展开：当月完整月历 */
  const [月视图已展开, set月视图已展开] = useState(false);
  const 缓存键 = `${当前用户ID ?? "anonymous"}_${当前日期}`;
  const 当天日记列表 = diariesByDate[缓存键] ?? [];
  const 当前周日期 = useMemo(() => 获取本周日期(当前日期), [当前日期]);
  const 当月网格 = useMemo(() => 获取当月日历网格(当前日期), [当前日期]);
  const 当前月份文案 = useMemo(() => {
    const d = new Date(当前日期);
    return `${d.getFullYear()}年${d.getMonth() + 1}月`;
  }, [当前日期]);

  const 当前主图 = 图片列表[0] ?? 默认封面图;
  const 选中心情色 = useMemo(() => 获取心情颜色(心情), [心情]);

  useEffect(() => {
    const 同步当前用户 = async () => {
      const { data } = await supabase.auth.getUser();
      set当前用户ID(data.user?.id ?? null);
    };
    void 同步当前用户();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        set当前用户ID(session?.user?.id ?? null);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!当前用户ID) {
      return;
    }
    void getDiariesByDate(当前用户ID, 当前日期);
  }, [getDiariesByDate, 当前日期, 当前用户ID]);

  useEffect(() => {
    const 跳转日期 = route.params?.selectedDate as string | undefined;
    if (!跳转日期) {
      return;
    }
    set当前日期(跳转日期);
    set编辑中的日记ID(null);
    set月视图已展开(false);
    set保存提示(`已切换到 ${跳转日期}`);
    navigation.setParams({ selectedDate: undefined });
  }, [navigation, route.params?.selectedDate]);

  const 选择图片 = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      set保存提示("请先允许访问相册");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsMultipleSelection: false,
    });

    if (!result.canceled && result.assets.length > 0) {
      const uri = result.assets[0].uri;
      set图片列表((prev) => [uri, ...prev.filter((item) => item !== uri)]);
      set保存提示("图片已导入");
    }
  };

  const 新增贴纸 = (uri: string) => {
    const now = Date.now();
    const sticker: StickerData = {
      id: `${now}`,
      uri,
      x: 70,
      y: 80,
      width: 96,
      height: 96,
      rotation: 0,
      zIndex: 10 + 贴纸列表.length,
    };
    set贴纸列表((prev) => [...prev, sticker]);
  };

  const 更新贴纸 = (next: StickerData) => {
    set贴纸列表((prev) => prev.map((item) => (item.id === next.id ? next : item)));
  };

  const 插入富文本片段 = (片段: string) => {
    set文本内容((prev) => `${prev}${片段}`);
  };

  const 重置编辑器 = () => {
    set编辑中的日记ID(null);
    set文本内容("");
    set图片列表([]);
    set贴纸列表([]);
    set心情("😊");
  };

  const 回填日记到编辑器 = (item: DiaryEntry) => {
    set编辑中的日记ID(item.id);
    set文本内容(item.content);
    set图片列表(item.images);
    set贴纸列表(item.stickers);
    set心情((item.mood as MoodEmoji) ?? "😊");
    set保存提示("已回填到编辑器，可修改后再次保存");
  };

  const 删除一条日记 = async (id: string) => {
    if (!当前用户ID) {
      set保存提示("请先在“我的”页面登录后再删除日记");
      return;
    }
    try {
      await removeDiary(id, 当前日期);
      set保存提示("已删除该条日记");
      if (编辑中的日记ID === id) {
        重置编辑器();
      }
    } catch (err) {
      set保存提示(err instanceof Error ? err.message : "删除失败");
    }
  };

  const 保存日记 = async () => {
    if (!当前用户ID) {
      set保存提示("请先在“我的”页面登录后再保存日记");
      return;
    }
    try {
      if (编辑中的日记ID) {
        await updateDiary(编辑中的日记ID, {
          content: 文本内容.trim() || "今天还没写内容",
          images: 图片列表,
          stickers: 贴纸列表,
          mood: 心情,
          date: 当前日期,
        });
        set保存提示("日记已更新");
      } else {
        await addDiary({
          userId: 当前用户ID,
          date: 当前日期,
          type: "free",
          content: 文本内容.trim() || "今天还没写内容",
          images: 图片列表,
          stickers: 贴纸列表,
          mood: 心情,
        });
        set保存提示("已保存到本地缓存与云端数据库");
      }
      await getDiariesByDate(当前用户ID, 当前日期);
      重置编辑器();
    } catch (err) {
      set保存提示(err instanceof Error ? err.message : "保存失败");
    }
  };

  const 切换周月视图 = () => {
    LayoutAnimation.configureNext({
      duration: 280,
      update: { type: LayoutAnimation.Types.easeInEaseOut },
      create: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
      delete: {
        type: LayoutAnimation.Types.easeInEaseOut,
        property: LayoutAnimation.Properties.opacity,
      },
    });
    set月视图已展开((prev) => !prev);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.root}>
        <View style={styles.header}>
          <View style={styles.headerInner}>
            <Image source={{ uri: 顶部书本图标 }} style={styles.headerBookIcon} resizeMode="contain" />
            <Text style={styles.headerTitle}>今日灵感</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={[styles.body, { paddingBottom: 底部留白 }]}>
          <View style={[styles.calendarCard, { width: 日历卡片宽 }]}>
            <Pressable
              style={styles.calendarTop}
              onPress={切换周月视图}
              accessibilityRole="button"
              accessibilityLabel={月视图已展开 ? "收起月历" : "展开月历"}
            >
              <Text style={styles.monthText}>{当前月份文案}</Text>
              <Image source={{ uri: 日历标题旁图标 }} style={styles.calendarSmallIcon} resizeMode="contain" />
            </Pressable>
            {!月视图已展开 ? (
              <View style={styles.dayRow}>
                {当前周日期.map((item) => (
                  <Pressable
                    key={item.完整日期}
                    style={styles.dayItem}
                    onPress={() => {
                      set当前日期(item.完整日期);
                      set编辑中的日记ID(null);
                      set保存提示(`已切换到 ${item.完整日期}`);
                    }}
                  >
                    <Text style={styles.dayLabel}>{item.星期}</Text>
                    <View
                      style={[
                        styles.dayChip,
                        当前日期 === item.完整日期 && styles.dayChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayNumber,
                          当前日期 === item.完整日期 && styles.dayNumberActive,
                        ]}
                      >
                        {item.日期}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            ) : (
              <View style={styles.monthSection}>
                <View style={styles.monthWeekTitleRow}>
                  {月历星期简写.map((文字, idx) => (
                    <Text key={`周标题-${idx}`} style={styles.monthWeekTitle}>
                      {文字}
                    </Text>
                  ))}
                </View>
                {Array.from({ length: Math.ceil(当月网格.length / 7) }).map((_, 行索引) => (
                  <View key={`月行-${行索引}`} style={styles.monthRow}>
                    {当月网格.slice(行索引 * 7, 行索引 * 7 + 7).map((格子, 列索引) => {
                      const key = `${行索引}-${列索引}`;
                      if (格子.类型 === "空白") {
                        return <View key={key} style={styles.monthCell占位} />;
                      }
                      const 选中 = 当前日期 === 格子.完整日期;
                      return (
                        <Pressable
                          key={key}
                          style={styles.monthCell}
                          onPress={() => {
                            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                            set当前日期(格子.完整日期);
                            set编辑中的日记ID(null);
                            set月视图已展开(false);
                            set保存提示(`已切换到 ${格子.完整日期}`);
                          }}
                        >
                          <View style={[styles.monthDayChip, 选中 && styles.dayChipActive]}>
                            <Text style={[styles.monthDayNumber, 选中 && styles.dayNumberActive]}>
                              {`${格子.日号}`.padStart(2, "0")}
                            </Text>
                          </View>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}
              </View>
            )}
          </View>

          <View style={styles.editorCard}>
            <View style={styles.actionRow}>
              <Pressable style={styles.smallBtn} onPress={选择图片}>
                <Text style={styles.smallBtnText}>导入图片</Text>
              </Pressable>
              <Pressable style={styles.smallBtn} onPress={() => 插入富文本片段("**加粗内容**")}>
                <Text style={styles.smallBtnText}>加粗</Text>
              </Pressable>
              <Pressable style={styles.smallBtn} onPress={() => 插入富文本片段("\n- 列表项")}>
                <Text style={styles.smallBtnText}>列表</Text>
              </Pressable>
            </View>

            <View style={styles.canvasWrap}>
              <Image source={{ uri: 当前主图 }} style={styles.coverImage} resizeMode="cover" />
              <View style={styles.stickerLayer} pointerEvents="box-none">
                {贴纸列表.map((sticker) => (
                  <StickerItem key={sticker.id} sticker={sticker} onChange={更新贴纸} />
                ))}
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stickerBar}>
              {贴纸素材.map((uri) => (
                <Pressable key={uri} style={styles.stickerChip} onPress={() => 新增贴纸(uri)}>
                  <Image source={{ uri }} style={styles.stickerPreview} />
                </Pressable>
              ))}
            </ScrollView>

            <TextInput
              value={文本内容}
              onChangeText={set文本内容}
              multiline
              placeholder="写下今天的故事...（支持 **加粗** 与换行）"
              placeholderTextColor="#9D8A67"
              style={styles.input}
              textAlignVertical="top"
            />

            <View style={styles.moodRow}>
              {MOOD_OPTIONS.map((emoji) => {
                const active = 心情 === emoji;
                return (
                  <Pressable
                    key={emoji}
                    onPress={() => set心情(emoji)}
                    style={[
                      styles.moodBtn,
                      active && { backgroundColor: 获取心情颜色(emoji), borderColor: "#8A6F3C" },
                    ]}
                  >
                    <Text style={styles.moodText}>{emoji}</Text>
                  </Pressable>
                );
              })}
              <View style={[styles.colorBadge, { backgroundColor: 选中心情色 }]}>
                <Text style={styles.colorBadgeText}>{选中心情色}</Text>
              </View>
            </View>

            <Pressable style={styles.saveBtn} onPress={保存日记} disabled={isLoading}>
              <Text style={styles.saveBtnText}>
                {isLoading ? "保存中..." : 编辑中的日记ID ? "更新日记" : "保存日记"}
              </Text>
            </Pressable>
            {编辑中的日记ID ? (
              <Pressable style={styles.cancelBtn} onPress={重置编辑器}>
                <Text style={styles.cancelBtnText}>取消编辑</Text>
              </Pressable>
            ) : null}
            {保存提示 ? <Text style={styles.hintText}>{保存提示}</Text> : null}
          </View>

          <View style={styles.listCard}>
            <Text style={styles.listTitle}>{当前日期} 已保存 {当天日记列表.length} 条</Text>
            {当天日记列表.length === 0 ? (
              <Text style={styles.emptyText}>还没有保存记录，先写下第一条吧。</Text>
            ) : (
              当天日记列表.map((item) => (
                <View key={item.id} style={styles.diaryItem}>
                  <View style={styles.diaryHead}>
                    <Text style={styles.diaryMood}>{item.mood ?? "😐"}</Text>
                    <Text style={styles.diaryTime}>
                      {new Date(item.updatedAt).toLocaleTimeString()}
                    </Text>
                  </View>
                  <Text numberOfLines={3} style={styles.diaryContent}>
                    {item.content}
                  </Text>
                  <View style={styles.diaryActionRow}>
                    <Pressable
                      style={[styles.actionMiniBtn, styles.editMiniBtn]}
                      onPress={() => 回填日记到编辑器(item)}
                    >
                      <Text style={styles.actionMiniBtnText}>编辑</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.actionMiniBtn, styles.deleteMiniBtn]}
                      onPress={() => 删除一条日记(item.id)}
                    >
                      <Text style={styles.actionMiniBtnText}>删除</Text>
                    </Pressable>
                  </View>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#FDFBF7" },
  root: { flex: 1, backgroundColor: "#FDFBF7" },
  header: {
    minHeight: 109,
    backgroundColor: "#F2C57E",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 18,
    paddingHorizontal: 16,
  },
  headerInner: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  headerBookIcon: { width: 32, height: 23, marginRight: 12 },
  headerTitle: {
    color: "#956B2A",
    fontSize: 20,
    fontWeight: "400",
    letterSpacing: -0.5,
    lineHeight: 28,
  },
  body: { alignItems: "center", paddingTop: 18 },
  calendarCard: {
    borderRadius: 卡片圆角,
    backgroundColor: "#FAF3E9",
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.05)",
    paddingVertical: 21,
    paddingHorizontal: 21,
    marginBottom: 16,
  },
  calendarTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 8, marginBottom: 16 },
  monthText: { color: "#8A6F3C", fontSize: 16, fontWeight: "700", lineHeight: 24 },
  calendarSmallIcon: { width: 15, height: 16.67 },
  dayRow: { flexDirection: "row", justifyContent: "space-between" },
  dayItem: { alignItems: "center" },
  dayLabel: { color: "#4E4639", fontSize: 10, lineHeight: 15, marginBottom: 6 },
  dayChip: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#E8E2D7", justifyContent: "center", alignItems: "center" },
  dayChipActive: { backgroundColor: "rgba(242, 197, 126, 0.95)" },
  dayNumber: { color: "#8A6F3C", fontSize: 13, fontWeight: "600", lineHeight: 19.5 },
  dayNumberActive: { fontWeight: "700" },
  monthSection: {
    marginTop: 4,
    overflow: "hidden",
  },
  monthWeekTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  monthWeekTitle: {
    flex: 1,
    textAlign: "center",
    color: "#9D8A67",
    fontSize: 11,
    fontWeight: "600",
  },
  monthRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  monthCell占位: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 36,
  },
  monthCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 36,
  },
  monthDayChip: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#E8E2D7",
    justifyContent: "center",
    alignItems: "center",
  },
  monthDayNumber: {
    color: "#8A6F3C",
    fontSize: 12,
    fontWeight: "600",
  },
  editorCard: {
    width: "92%",
    borderRadius: 16,
    backgroundColor: "#FAF3E9",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
    padding: 12,
    marginBottom: 18,
  },
  actionRow: { flexDirection: "row", marginBottom: 10 },
  smallBtn: {
    backgroundColor: "#F2C57E",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
  },
  smallBtnText: { color: "#6F5324", fontSize: 12, fontWeight: "600" },
  canvasWrap: { borderRadius: 卡片圆角, overflow: "hidden", height: 260, marginBottom: 10 },
  coverImage: { width: "100%", height: "100%" },
  stickerLayer: {
    ...StyleSheet.absoluteFillObject,
  },
  stickerBar: { marginBottom: 10 },
  stickerChip: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  stickerPreview: { width: 34, height: 34 },
  input: {
    minHeight: 140,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    backgroundColor: "#FFFDF9",
    padding: 12,
    color: "#4E4639",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 10,
  },
  moodRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  moodBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
    backgroundColor: "#FFFFFF",
  },
  moodText: { fontSize: 20 },
  colorBadge: {
    marginLeft: 4,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  colorBadgeText: { color: "#6F5324", fontSize: 12, fontWeight: "700" },
  saveBtn: {
    borderRadius: 14,
    backgroundColor: "#F2C57E",
    paddingVertical: 12,
    alignItems: "center",
  },
  saveBtnText: { color: "#6F5324", fontSize: 15, fontWeight: "700" },
  cancelBtn: {
    marginTop: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#C7B089",
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: "#FFFDF9",
  },
  cancelBtnText: { color: "#8A6F3C", fontSize: 14, fontWeight: "600" },
  hintText: {
    marginTop: 8,
    color: "#8A6F3C",
    fontSize: 13,
  },
  listCard: {
    width: "92%",
    borderRadius: 16,
    backgroundColor: "#FFFDF9",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
    padding: 12,
  },
  listTitle: {
    color: "#6F5324",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 8,
  },
  emptyText: {
    color: "#9D8A67",
    fontSize: 13,
  },
  diaryItem: {
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    padding: 10,
    marginBottom: 8,
  },
  diaryHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  diaryMood: {
    fontSize: 18,
  },
  diaryTime: {
    color: "#9D8A67",
    fontSize: 11,
  },
  diaryContent: {
    color: "#4E4639",
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 8,
  },
  diaryActionRow: {
    flexDirection: "row",
  },
  actionMiniBtn: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 8,
  },
  editMiniBtn: {
    backgroundColor: "#F2C57E",
  },
  deleteMiniBtn: {
    backgroundColor: "#E9D6D4",
  },
  actionMiniBtnText: {
    color: "#6F5324",
    fontSize: 12,
    fontWeight: "600",
  },
});
