import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import RecordScreen from "../screens/RecordScreen";
import GrowthScreen from "../screens/GrowthScreen";
import StatsScreen from "../screens/StatsScreen";
import ProfileScreen from "../screens/ProfileScreen";
import { 底部标签图标 } from "./bottomTabIcons";

export type 主导航标签参数列表 = {
  记录: { selectedDate?: string } | undefined;
  成长: undefined;
  统计: undefined;
  我的: undefined;
};

const Tab = createBottomTabNavigator<主导航标签参数列表>();

type 标签键 = keyof 主导航标签参数列表;

function 解析路由对应标签(routeName: string): 标签键 | null {
  switch (routeName) {
    case "记录":
      return "记录";
    case "成长":
      return "成长";
    case "统计":
      return "统计";
    case "我的":
      return "我的";
    default:
      return null;
  }
}

function 悬浮胶囊标签栏(props: BottomTabBarProps) {
  const { state, descriptors, navigation } = props;
  const insets = useSafeAreaInsets();
  const 底边距 = 24 + insets.bottom;

  return (
    <View style={[styles.tabBarWrap, { bottom: 底边距 }]} accessibilityRole="tablist">
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const 标签名 = 解析路由对应标签(route.name);
          if (!标签名) {
            return null;
          }

          const isFocused = state.index === index;
          const { options } = descriptors[route.key];

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: "tabLongPress",
              target: route.key,
            });
          };

          const uri =
            标签名 === "记录"
              ? 底部标签图标.记录
              : 标签名 === "成长"
                ? 底部标签图标.成长
                : 标签名 === "统计"
                  ? 底部标签图标.统计
                  : 底部标签图标.我的;

          const 图标样式 =
            标签名 === "我的"
              ? [styles.tabIconImage, styles.tabIconImageSm]
              : styles.tabIconImage;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarButtonTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={isFocused ? styles.tabItemActive : styles.tabItem}
            >
              <Image
                source={{ uri }}
                style={图标样式}
                resizeMode="contain"
              />
              <Text style={styles.tabText}>{标签名}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="记录"
      tabBar={(props) => <悬浮胶囊标签栏 {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="记录" component={RecordScreen} />
      <Tab.Screen name="成长" component={GrowthScreen} />
      <Tab.Screen name="统计" component={StatsScreen} />
      <Tab.Screen name="我的" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBarWrap: {
    position: "absolute",
    left: 20,
    right: 20,
    alignItems: "stretch",
  },
  tabBar: {
    minHeight: 75,
    borderRadius: 32,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingVertical: 9,
    paddingHorizontal: 18,
    shadowColor: "rgba(30, 27, 22, 1)",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.1,
    shadowRadius: 40,
    elevation: 12,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tabItemActive: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F2C57E",
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingVertical: 10,
    shadowColor: "rgba(242, 197, 126, 0.2)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 4,
  },
  tabIconImage: {
    width: 15,
    height: 15,
    marginBottom: 2,
  },
  tabIconImageSm: {
    width: 13.33,
    height: 13.33,
  },
  tabText: {
    color: "#8A6F3C",
    fontSize: 10,
    lineHeight: 15,
  },
});
