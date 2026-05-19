import React from "react";
import {
  Image,
  ImageBackground,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { theme } from "../utils/theme";

const 波点背景图 =
  "https://www.figma.com/api/mcp/asset/12607c94-7ba7-4cae-b521-bbb202dbbd67";
const 日记封面图 =
  "https://www.figma.com/api/mcp/asset/46c5bbb0-fd31-4581-84ee-77afc7792a99";

const 日历数据 = [
  { 星期: "周一", 日期: "09", 选中: false },
  { 星期: "周二", 日期: "10", 选中: true },
  { 星期: "周三", 日期: "11", 选中: false },
  { 星期: "周四", 日期: "12", 选中: false },
  { 星期: "周五", 日期: "13", 选中: false },
  { 星期: "周六", 日期: "14", 选中: false },
  { 星期: "周日", 日期: "15", 选中: false },
];

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>📖 今日灵感</Text>
        </View>

        <ImageBackground source={{ uri: 波点背景图 }} style={styles.contentArea} imageStyle={styles.dotBg}>
          <View style={styles.calendarCard}>
            <View style={styles.calendarTop}>
              <Text style={styles.monthText}>2024年9月</Text>
              <Text style={styles.monthIcon}>📅</Text>
            </View>

            <View style={styles.dayRow}>
              {日历数据.map((item) => (
                <View key={item.日期} style={styles.dayItem}>
                  <Text style={styles.dayLabel}>{item.星期}</Text>
                  <View style={[styles.dayChip, item.选中 && styles.dayChipActive]}>
                    <Text style={[styles.dayNumber, item.选中 && styles.dayNumberActive]}>{item.日期}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          <Image source={{ uri: 日记封面图 }} style={styles.coverImage} resizeMode="cover" />

          <Text style={styles.hintText}>开始写日记吧.....</Text>
        </ImageBackground>

        <View style={styles.tabBar}>
          <View style={styles.tabItemActive}>
            <Text style={styles.tabIcon}>📝</Text>
            <Text style={styles.tabText}>记录</Text>
          </View>
          <View style={styles.tabItem}>
            <Text style={styles.tabIcon}>✨</Text>
            <Text style={styles.tabText}>成长</Text>
          </View>
          <View style={styles.tabItem}>
            <Text style={styles.tabIcon}>📊</Text>
            <Text style={styles.tabText}>统计</Text>
          </View>
          <View style={styles.tabItem}>
            <Text style={styles.tabIcon}>👤</Text>
            <Text style={styles.tabText}>我的</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  root: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  header: {
    height: 110,
    backgroundColor: theme.colors.header,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 18,
  },
  headerTitle: {
    color: theme.colors.textPrimary,
    fontSize: 28,
    fontFamily: theme.fonts.title,
    fontWeight: "500",
  },
  contentArea: {
    flex: 1,
    alignItems: "center",
    paddingTop: 18,
  },
  dotBg: {
    opacity: 0.3,
    resizeMode: "cover",
  },
  calendarCard: {
    width: "90%",
    borderRadius: 32,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
    paddingVertical: 18,
    paddingHorizontal: 14,
    marginBottom: 20,
  },
  calendarTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 8,
    marginBottom: 12,
  },
  monthText: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.title,
    fontSize: 28,
    fontWeight: "700",
  },
  monthIcon: {
    fontSize: 20,
  },
  dayRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dayItem: {
    alignItems: "center",
    gap: 6,
  },
  dayLabel: {
    color: theme.colors.textSecondary,
    fontFamily: theme.fonts.body,
    fontSize: 10,
  },
  dayChip: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.chip,
    justifyContent: "center",
    alignItems: "center",
  },
  dayChipActive: {
    backgroundColor: theme.colors.chipActive,
  },
  dayNumber: {
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.body,
    fontSize: 13,
    fontWeight: "600",
  },
  dayNumberActive: {
    fontWeight: "700",
  },
  coverImage: {
    width: "80%",
    aspectRatio: 323 / 416,
    borderRadius: 14,
    marginBottom: 20,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 40,
    elevation: 8,
  },
  hintText: {
    alignSelf: "flex-start",
    marginLeft: "10%",
    color: theme.colors.textPrimary,
    fontFamily: theme.fonts.body,
    fontSize: 24,
    marginBottom: 130,
  },
  tabBar: {
    position: "absolute",
    left: 20,
    right: 20,
    bottom: 24,
    height: 75,
    borderRadius: 32,
    backgroundColor: theme.colors.tabBg,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 40,
    elevation: 12,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
  },
  tabItemActive: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.colors.header,
    borderRadius: 28,
    minWidth: 76,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  tabIcon: {
    fontSize: 15,
    color: theme.colors.tabIcon,
    marginBottom: 2,
  },
  tabText: {
    color: theme.colors.tabIcon,
    fontFamily: theme.fonts.body,
    fontSize: 10,
    lineHeight: 15,
  },
});
