import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import Constants from "expo-constants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import type { User } from "@supabase/supabase-js";
import { theme } from "../utils/theme";
import { supabase } from "../services/supabase";
import { 获取用户全部日记 } from "../services/diaryService";

function 认证错误转中文(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes("email not confirmed")) {
    return "当前项目仍开启邮箱验证。请到 Supabase 控制台关闭“Confirm email”后再试。";
  }
  if (lower.includes("invalid login credentials")) {
    return "邮箱或密码错误。";
  }
  if (lower.includes("already registered")) {
    return "该邮箱已注册，请直接登录。";
  }
  return message;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const 底部留白 = 110 + insets.bottom;

  const [当前用户, set当前用户] = useState<User | null>(null);
  const [日记总数, set日记总数] = useState(0);
  const [提示, set提示] = useState("");
  const [深色模式, set深色模式] = useState(false);
  const [生物解锁, set生物解锁] = useState(false);
  const [认证模式, set认证模式] = useState<"login" | "register">("login");
  const [邮箱, set邮箱] = useState("");
  const [密码, set密码] = useState("");
  const [认证中, set认证中] = useState(false);
  const [资料保存中, set资料保存中] = useState(false);
  const [用户名输入, set用户名输入] = useState("");
  const [头像链接输入, set头像链接输入] = useState("");
  const [手机号输入, set手机号输入] = useState("");
  const [新邮箱输入, set新邮箱输入] = useState("");
  const [新密码输入, set新密码输入] = useState("");
  const [设置页可见, set设置页可见] = useState(false);
  const [提醒时间输入, set提醒时间输入] = useState("21:30");
  const [主题模式, set主题模式] = useState<"浅色" | "深色" | "奶油">("奶油");
  const [导出中, set导出中] = useState(false);
  const [协议页可见, set协议页可见] = useState(false);
  const [导出预览文本, set导出预览文本] = useState("");
  const [导出预览标题, set导出预览标题] = useState("");

  const 刷新用户与统计 = async () => {
    const { data } = await supabase.auth.getUser();
    const user = data.user ?? null;
    set当前用户(user);
    if (!user) {
      set日记总数(0);
      return;
    }
    try {
      const entries = await 获取用户全部日记(user.id);
      set日记总数(entries.length);
    } catch (err) {
      set提示(err instanceof Error ? err.message : "读取用户数据失败");
    }
  };

  useEffect(() => {
    const 初始化 = async () => {
      await 刷新用户与统计();
    };

    void 初始化();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      set当前用户(session?.user ?? null);
      if (!session?.user) {
        set日记总数(0);
      } else {
        void 刷新用户与统计();
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!当前用户) {
      set用户名输入("");
      set头像链接输入("");
      set手机号输入("");
      set新邮箱输入("");
      set新密码输入("");
      return;
    }
    set用户名输入(当前用户.user_metadata?.display_name ?? "");
    set头像链接输入(当前用户.user_metadata?.avatar_url ?? "");
    set手机号输入(当前用户.user_metadata?.phone ?? 当前用户.phone ?? "");
    set新邮箱输入(当前用户.email ?? "");
    set新密码输入("");
  }, [当前用户]);

  useEffect(() => {
    const 读取本地设置 = async () => {
      try {
        const [提醒时间, 主题, 生物开关] = await Promise.all([
          AsyncStorage.getItem("settings.reminderTime"),
          AsyncStorage.getItem("settings.themeMode"),
          AsyncStorage.getItem("settings.biometric"),
        ]);
        if (提醒时间) {
          set提醒时间输入(提醒时间);
        }
        if (主题 === "浅色" || 主题 === "深色" || 主题 === "奶油") {
          set主题模式(主题);
        }
        if (生物开关 === "1" || 生物开关 === "0") {
          set生物解锁(生物开关 === "1");
        }
      } catch (_err) {
        // 忽略设置读取失败，保持默认值
      }
    };
    void 读取本地设置();
  }, []);

  useEffect(() => {
    void AsyncStorage.setItem("settings.reminderTime", 提醒时间输入);
  }, [提醒时间输入]);

  useEffect(() => {
    void AsyncStorage.setItem("settings.themeMode", 主题模式);
  }, [主题模式]);

  useEffect(() => {
    void AsyncStorage.setItem("settings.biometric", 生物解锁 ? "1" : "0");
  }, [生物解锁]);

  const 用户展示名 = useMemo(() => {
    if (!当前用户) {
      return "未登录";
    }
    return 当前用户.user_metadata?.display_name ?? 当前用户.email ?? "未命名用户";
  }, [当前用户]);

  const 执行认证 = async () => {
    if (!邮箱 || !密码) {
      set提示("请先输入邮箱和密码");
      return;
    }
    try {
      set认证中(true);
      set提示("");
      if (认证模式 === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: 邮箱.trim(),
          password: 密码,
        });
        if (error) {
          set提示(`登录失败：${认证错误转中文(error.message)}`);
          return;
        }
        set提示("登录成功");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: 邮箱.trim(),
          password: 密码,
        });
        if (error) {
          set提示(`注册失败：${认证错误转中文(error.message)}`);
          return;
        }
        if (data.session) {
          set提示("注册并登录成功");
        } else {
          // 若项目未开启邮箱验证，尝试直接登录
          const { error: 登录错误 } = await supabase.auth.signInWithPassword({
            email: 邮箱.trim(),
            password: 密码,
          });
          if (登录错误) {
            set提示(`注册成功，但自动登录失败：${认证错误转中文(登录错误.message)}`);
            return;
          }
          set提示("注册成功并已自动登录");
        }
      }
    } catch (err) {
      set提示(err instanceof Error ? err.message : "认证失败");
    } finally {
      set认证中(false);
    }
  };

  const 退出登录 = async () => {
    await supabase.auth.signOut();
  };

  const 选择头像 = async () => {
    const 权限 = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!权限.granted) {
      set提示("请先允许访问相册，才能设置头像");
      return;
    }
    const 结果 = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
      aspect: [1, 1],
    });
    if (!结果.canceled && 结果.assets.length > 0) {
      set头像链接输入(结果.assets[0].uri);
      set提示("已选择新头像，记得点“保存资料”");
    }
  };

  const 保存个人资料 = async () => {
    if (!当前用户) {
      set提示("请先登录");
      return;
    }
    try {
      set资料保存中(true);
      set提示("");
      const metadata = {
        ...当前用户.user_metadata,
        display_name: 用户名输入.trim() || "未命名用户",
        avatar_url: 头像链接输入.trim() || "",
        phone: 手机号输入.trim() || "",
      };
      const { error } = await supabase.auth.updateUser({
        data: metadata,
      });
      if (error) {
        set提示(`保存资料失败：${认证错误转中文(error.message)}`);
        return;
      }
      await 刷新用户与统计();
      set提示("个人资料已保存");
    } catch (err) {
      set提示(err instanceof Error ? err.message : "保存资料失败");
    } finally {
      set资料保存中(false);
    }
  };

  const 绑定手机号 = async () => {
    if (!当前用户) {
      set提示("请先登录");
      return;
    }
    if (!手机号输入.trim()) {
      set提示("请先输入手机号");
      return;
    }
    try {
      set资料保存中(true);
      set提示("");
      const { error } = await supabase.auth.updateUser({
        phone: 手机号输入.trim(),
        data: {
          ...当前用户.user_metadata,
          phone: 手机号输入.trim(),
        },
      });
      if (error) {
        set提示(`绑定手机号失败：${认证错误转中文(error.message)}`);
        return;
      }
      await 刷新用户与统计();
      set提示("手机号已提交绑定");
    } catch (err) {
      set提示(err instanceof Error ? err.message : "绑定手机号失败");
    } finally {
      set资料保存中(false);
    }
  };

  const 绑定邮箱 = async () => {
    if (!当前用户) {
      set提示("请先登录");
      return;
    }
    if (!新邮箱输入.trim()) {
      set提示("请先输入新邮箱");
      return;
    }
    try {
      set资料保存中(true);
      set提示("");
      const { error } = await supabase.auth.updateUser({
        email: 新邮箱输入.trim(),
      });
      if (error) {
        set提示(`绑定邮箱失败：${认证错误转中文(error.message)}`);
        return;
      }
      await 刷新用户与统计();
      set提示("邮箱更新请求已提交");
    } catch (err) {
      set提示(err instanceof Error ? err.message : "绑定邮箱失败");
    } finally {
      set资料保存中(false);
    }
  };

  const 修改密码 = async () => {
    if (!当前用户) {
      set提示("请先登录");
      return;
    }
    if (!新密码输入.trim() || 新密码输入.trim().length < 6) {
      set提示("新密码至少 6 位");
      return;
    }
    try {
      set资料保存中(true);
      set提示("");
      const { error } = await supabase.auth.updateUser({
        password: 新密码输入.trim(),
      });
      if (error) {
        set提示(`修改密码失败：${认证错误转中文(error.message)}`);
        return;
      }
      set新密码输入("");
      set提示("密码修改成功");
    } catch (err) {
      set提示(err instanceof Error ? err.message : "修改密码失败");
    } finally {
      set资料保存中(false);
    }
  };

  const 当前背景色 = useMemo(() => {
    if (主题模式 === "深色") {
      return "#1F1A14";
    }
    if (主题模式 === "浅色") {
      return "#FFFFFF";
    }
    return theme.colors.bg;
  }, [主题模式]);

  const 当前卡片色 = useMemo(() => {
    if (主题模式 === "深色") {
      return "#2D261E";
    }
    if (主题模式 === "浅色") {
      return "#F7F7F7";
    }
    return "#FAF3E9";
  }, [主题模式]);

  const 打开导出预览 = async (格式: "json" | "markdown") => {
    if (!当前用户) {
      set提示("请先登录后再导出");
      return;
    }
    try {
      set导出中(true);
      const entries = await 获取用户全部日记(当前用户.id);
      if (格式 === "json") {
        const 文本 = JSON.stringify(entries, null, 2);
        set导出预览标题("JSON 导出预览");
        set导出预览文本(文本);
        return;
      }
      const md = entries
        .map((item) => {
          const 图片段 = item.images.length > 0 ? `\n图片：${item.images.join("、")}` : "";
          const 心情段 = item.mood ? `\n心情：${item.mood}` : "";
          const 标签段 = item.category ? `\n分类：${item.category}` : "";
          return `## ${item.date} · ${item.type}\n\n${item.content}${心情段}${标签段}${图片段}\n`;
        })
        .join("\n---\n\n");
      set导出预览标题("Markdown 导出预览");
      set导出预览文本(md || "# 暂无日记内容");
    } catch (err) {
      set提示(err instanceof Error ? err.message : "导出失败");
    } finally {
      set导出中(false);
    }
  };

  const 分享导出文本 = async () => {
    if (!导出预览文本) {
      set提示("暂无可分享内容");
      return;
    }
    try {
      await Share.share({
        message: 导出预览文本,
      });
    } catch (_err) {
      set提示("系统分享失败，请稍后再试");
    }
  };

  const 保存提醒时间 = () => {
    const 合法 = /^([01]\d|2[0-3]):([0-5]\d)$/.test(提醒时间输入.trim());
    if (!合法) {
      set提示("提醒时间格式需为 HH:mm，例如 21:30");
      return;
    }
    set提示(`提醒时间已保存为 ${提醒时间输入}`);
  };

  const 打开反馈入口 = async () => {
    const 地址 = "mailto:mindtrack-feedback@example.com?subject=心轨反馈";
    const 可打开 = await Linking.canOpenURL(地址);
    if (!可打开) {
      set提示("当前设备无法打开反馈入口");
      return;
    }
    await Linking.openURL(地址);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: 当前背景色 }]} edges={["top"]}>
      <ScrollView contentContainerStyle={[styles.root, { paddingBottom: 底部留白 }]}>
        <Text style={styles.title}>我的</Text>

        <View style={styles.card}>
          <View style={styles.profileTop}>
            <Image
              source={{
                uri: 当前用户?.user_metadata?.avatar_url || 头像链接输入 || "https://i.pravatar.cc/128?img=12",
              }}
              style={styles.avatar}
            />
            <View style={styles.profileMeta}>
              <Text style={styles.name}>{用户展示名}</Text>
              {当前用户 ? (
                <Pressable style={styles.avatarBtn} onPress={选择头像} disabled={资料保存中}>
                  <Text style={styles.avatarBtnText}>更换头像</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
          <Text style={styles.info}>邮箱：{当前用户?.email ?? "未登录"}</Text>
          <Text style={styles.info}>用户ID：{当前用户?.id ?? "-"}</Text>
          <Text style={styles.info}>累计日记：{日记总数} 条</Text>
        </View>

        {!当前用户 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>账号系统</Text>
            <View style={styles.authSwitchRow}>
              <Pressable
                style={[styles.authSwitchBtn, 认证模式 === "login" && styles.authSwitchBtnActive]}
                onPress={() => set认证模式("login")}
              >
                <Text style={[styles.authSwitchText, 认证模式 === "login" && styles.authSwitchTextActive]}>登录</Text>
              </Pressable>
              <Pressable
                style={[styles.authSwitchBtn, 认证模式 === "register" && styles.authSwitchBtnActive]}
                onPress={() => set认证模式("register")}
              >
                <Text style={[styles.authSwitchText, 认证模式 === "register" && styles.authSwitchTextActive]}>注册</Text>
              </Pressable>
            </View>

            <TextInput
              value={邮箱}
              onChangeText={set邮箱}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="邮箱"
              placeholderTextColor="#A08B63"
              style={styles.input}
            />
            <TextInput
              value={密码}
              onChangeText={set密码}
              secureTextEntry
              placeholder="密码"
              placeholderTextColor="#A08B63"
              style={styles.input}
            />

            <Pressable style={styles.btn} onPress={执行认证} disabled={认证中}>
              {认证中 ? <ActivityIndicator color="#6F5324" /> : <Text style={styles.btnText}>{认证模式 === "login" ? "立即登录" : "立即注册"}</Text>}
            </Pressable>
          </View>
        ) : null}

        <Pressable style={styles.card} onPress={() => set设置页可见(true)}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>设置</Text>
            <Text style={styles.settingArrow}>›</Text>
          </View>
          <Text style={styles.info}>点击进入个人信息与账号安全</Text>
        </Pressable>

        {当前用户 ? (
          <Pressable style={styles.logoutBtn} onPress={退出登录}>
            <Text style={styles.logoutText}>退出登录</Text>
          </Pressable>
        ) : null}

        {提示 ? <Text style={styles.hint}>{提示}</Text> : null}
      </ScrollView>

      <Modal visible={设置页可见} animationType="slide" onRequestClose={() => set设置页可见(false)}>
        <SafeAreaView style={[styles.safe, { backgroundColor: 当前背景色 }]} edges={["top"]}>
          <ScrollView contentContainerStyle={[styles.root, { paddingBottom: 底部留白 }]}>
            <View style={styles.settingPageHeader}>
              <Pressable style={styles.backBtn} onPress={() => set设置页可见(false)}>
                <Text style={styles.backBtnText}>返回</Text>
              </Pressable>
              <Text style={styles.title}>设置</Text>
              <View style={styles.backBtnPlaceholder} />
            </View>

            <View style={[styles.card, { backgroundColor: 当前卡片色 }]}>
              <Text style={styles.sectionSubTitle}>主题切换</Text>
              <View style={styles.themeRow}>
                {(["浅色", "深色", "奶油"] as const).map((主题) => (
                  <Pressable
                    key={主题}
                    style={[styles.themeChip, 主题模式 === 主题 && styles.themeChipActive]}
                    onPress={() => {
                      set主题模式(主题);
                      set提示(`已切换到${主题}主题`);
                    }}
                  >
                    <Text style={[styles.themeChipText, 主题模式 === 主题 && styles.themeChipTextActive]}>{主题}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            {当前用户 ? (
              <View style={[styles.card, { backgroundColor: 当前卡片色 }]}>
                <Text style={styles.sectionSubTitle}>个人资料</Text>
                <TextInput
                  value={用户名输入}
                  onChangeText={set用户名输入}
                  placeholder="用户名"
                  placeholderTextColor="#A08B63"
                  style={styles.input}
                />
                <TextInput
                  value={头像链接输入}
                  onChangeText={set头像链接输入}
                  placeholder="头像链接（可选）"
                  placeholderTextColor="#A08B63"
                  style={styles.input}
                />
                <Pressable style={styles.btn} onPress={保存个人资料} disabled={资料保存中}>
                  {资料保存中 ? <ActivityIndicator color="#6F5324" /> : <Text style={styles.btnText}>保存资料</Text>}
                </Pressable>
              </View>
            ) : null}

            {当前用户 ? (
              <View style={[styles.card, { backgroundColor: 当前卡片色 }]}>
                <Text style={styles.sectionSubTitle}>账号安全</Text>
                <TextInput
                  value={手机号输入}
                  onChangeText={set手机号输入}
                  keyboardType="phone-pad"
                  placeholder="绑定手机号"
                  placeholderTextColor="#A08B63"
                  style={styles.input}
                />
                <Pressable style={styles.btn} onPress={绑定手机号} disabled={资料保存中}>
                  <Text style={styles.btnText}>绑定手机号</Text>
                </Pressable>

                <TextInput
                  value={新邮箱输入}
                  onChangeText={set新邮箱输入}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="绑定邮箱"
                  placeholderTextColor="#A08B63"
                  style={styles.input}
                />
                <Pressable style={styles.btn} onPress={绑定邮箱} disabled={资料保存中}>
                  <Text style={styles.btnText}>绑定邮箱</Text>
                </Pressable>

                <TextInput
                  value={新密码输入}
                  onChangeText={set新密码输入}
                  secureTextEntry
                  placeholder="新密码（至少6位）"
                  placeholderTextColor="#A08B63"
                  style={styles.input}
                />
                <Pressable style={styles.btn} onPress={修改密码} disabled={资料保存中}>
                  <Text style={styles.btnText}>修改密码</Text>
                </Pressable>
              </View>
            ) : (
              <View style={[styles.card, { backgroundColor: 当前卡片色 }]}>
                <Text style={styles.info}>请先登录后再管理个人信息和账号安全。</Text>
              </View>
            )}

            <View style={[styles.card, { backgroundColor: 当前卡片色 }]}>
              <Text style={styles.sectionSubTitle}>数据管理</Text>
              <Pressable style={styles.btn} onPress={() => void 打开导出预览("json")} disabled={导出中}>
                <Text style={styles.btnText}>导出 JSON</Text>
              </Pressable>
              <Pressable style={styles.btn} onPress={() => void 打开导出预览("markdown")} disabled={导出中}>
                <Text style={styles.btnText}>导出 Markdown</Text>
              </Pressable>
              {导出中 ? <ActivityIndicator color="#6F5324" style={{ marginTop: 8 }} /> : null}
              {导出预览文本 ? (
                <>
                  <Text style={styles.previewTitle}>{导出预览标题}</Text>
                  <View style={styles.previewBox}>
                    <Text numberOfLines={10} style={styles.previewText}>
                      {导出预览文本}
                    </Text>
                  </View>
                  <Pressable style={styles.btn} onPress={分享导出文本}>
                    <Text style={styles.btnText}>系统分享导出内容</Text>
                  </Pressable>
                </>
              ) : null}
            </View>

            <View style={[styles.card, { backgroundColor: 当前卡片色 }]}>
              <Text style={styles.sectionSubTitle}>关于</Text>
              <Text style={styles.info}>版本：{Constants.expoConfig?.version ?? "开发版"}</Text>
              <Pressable style={styles.btn} onPress={() => set协议页可见(true)}>
                <Text style={styles.btnText}>用户协议</Text>
              </Pressable>
              <Pressable style={styles.btn} onPress={() => void 打开反馈入口()}>
                <Text style={styles.btnText}>反馈入口</Text>
              </Pressable>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      <Modal visible={协议页可见} animationType="slide" onRequestClose={() => set协议页可见(false)}>
        <SafeAreaView style={styles.safe} edges={["top"]}>
          <View style={styles.root}>
            <View style={styles.settingPageHeader}>
              <Pressable style={styles.backBtn} onPress={() => set协议页可见(false)}>
                <Text style={styles.backBtnText}>返回</Text>
              </Pressable>
              <Text style={styles.title}>用户协议</Text>
              <View style={styles.backBtnPlaceholder} />
            </View>
            <View style={styles.card}>
              <Text style={styles.info}>
                本应用仅用于个人日记记录与情绪管理。你对输入内容拥有完整控制权，未经你主动分享，应用不会向第三方公开你的日记内容。
                使用过程中请妥善保管账号信息，如因设备遗失或账号泄露造成的数据风险需自行承担。继续使用即视为同意本协议。
              </Text>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.bg,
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
  profileTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  profileMeta: {
    marginLeft: 12,
    flex: 1,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#E8E2D7",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
  },
  avatarBtn: {
    marginTop: 6,
    alignSelf: "flex-start",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#C7B089",
    backgroundColor: "#FFFDF9",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  avatarBtnText: {
    color: "#8A6F3C",
    fontSize: 12,
    fontWeight: "700",
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: "#8A6F3C",
    marginBottom: 8,
  },
  info: {
    fontSize: 13,
    color: "#4E4639",
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#8A6F3C",
    marginBottom: 8,
  },
  sectionSubTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#8A6F3C",
    marginBottom: 8,
    marginTop: 2,
  },
  themeRow: {
    flexDirection: "row",
    marginTop: 2,
  },
  themeChip: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#C7B089",
    backgroundColor: "#FFFDF9",
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
  },
  themeChipActive: {
    backgroundColor: "#F2C57E",
    borderColor: "#8A6F3C",
  },
  themeChipText: {
    color: "#8A6F3C",
    fontSize: 13,
    fontWeight: "700",
  },
  themeChipTextActive: {
    color: "#6F5324",
  },
  previewTitle: {
    marginTop: 8,
    marginBottom: 6,
    color: "#8A6F3C",
    fontSize: 13,
    fontWeight: "700",
  },
  previewBox: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    backgroundColor: "#FFFDF9",
    padding: 10,
    marginBottom: 8,
  },
  previewText: {
    color: "#4E4639",
    fontSize: 12,
    lineHeight: 18,
  },
  settingArrow: {
    fontSize: 22,
    color: "#8A6F3C",
    marginTop: -3,
  },
  settingPageHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  backBtn: {
    minWidth: 56,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  backBtnText: {
    color: "#8A6F3C",
    fontSize: 15,
    fontWeight: "700",
  },
  backBtnPlaceholder: {
    width: 56,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  btn: {
    borderRadius: 12,
    backgroundColor: "#F2C57E",
    paddingVertical: 10,
    alignItems: "center",
    marginBottom: 2,
  },
  btnText: {
    color: "#6F5324",
    fontSize: 14,
    fontWeight: "700",
  },
  authSwitchRow: {
    flexDirection: "row",
    marginBottom: 10,
  },
  authSwitchBtn: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#C7B089",
    backgroundColor: "#FFFDF9",
    alignItems: "center",
    paddingVertical: 9,
    marginRight: 8,
  },
  authSwitchBtnActive: {
    backgroundColor: "#F2C57E",
    borderColor: "#8A6F3C",
  },
  authSwitchText: {
    color: "#8A6F3C",
    fontSize: 14,
    fontWeight: "700",
  },
  authSwitchTextActive: {
    color: "#6F5324",
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    backgroundColor: "#FFFDF9",
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#4E4639",
    marginBottom: 8,
  },
  logoutBtn: {
    borderRadius: 14,
    backgroundColor: "#E9D6D4",
    paddingVertical: 11,
    alignItems: "center",
  },
  logoutText: {
    color: "#6F5324",
    fontSize: 14,
    fontWeight: "700",
  },
  hint: {
    marginTop: 10,
    color: "#8A6F3C",
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 8,
  },
});
