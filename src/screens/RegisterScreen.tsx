import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../services/supabase";

const 顶部书本图标 =
  "https://www.figma.com/api/mcp/asset/cf533609-0055-40e9-b603-8b3592c0bce6";

type RegisterScreenProps = {
  onSwitchToLogin: () => void;
};

function 转换认证错误(errorMessage: string) {
  if (errorMessage.toLowerCase().includes("email not confirmed")) {
    return "当前项目仍开启邮箱验证。请到 Supabase 控制台关闭“Confirm email”。";
  }
  if (errorMessage.toLowerCase().includes("already registered")) {
    return "该邮箱已注册，请直接登录。";
  }
  if (errorMessage.toLowerCase().includes("password")) {
    return "密码不符合要求，请至少 6 位。";
  }
  return errorMessage;
}

export default function RegisterScreen({ onSwitchToLogin }: RegisterScreenProps) {
  const [邮箱, set邮箱] = useState("");
  const [密码, set密码] = useState("");
  const [提示, set提示] = useState("");
  const [加载中, set加载中] = useState(false);

  const 处理注册 = async () => {
    if (!邮箱 || !密码) {
      set提示("请先输入邮箱和密码");
      return;
    }

    try {
      set加载中(true);
      set提示("");

      const { data, error } = await supabase.auth.signUp({
        email: 邮箱.trim(),
        password: 密码,
      });

      if (error) {
        set提示(`注册失败：${转换认证错误(error.message)}`);
        return;
      }

      if (data.session && data.user?.id) {
        set提示(`注册并登录成功，用户ID：${data.user.id}`);
        return;
      }

      const { error: 登录错误 } = await supabase.auth.signInWithPassword({
        email: 邮箱.trim(),
        password: 密码,
      });

      if (登录错误) {
        set提示(`注册成功，但自动登录失败：${转换认证错误(登录错误.message)}`);
        return;
      }

      set提示("注册成功并已自动登录");
    } catch (err) {
      set提示(err instanceof Error ? err.message : "注册失败");
    } finally {
      set加载中(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View style={styles.headerInner}>
          <Image source={{ uri: 顶部书本图标 }} style={styles.headerBookIcon} resizeMode="contain" />
          <Text style={styles.headerTitle}>创建账号</Text>
        </View>
      </View>
      <KeyboardAvoidingView
        style={styles.wrap}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.phoneFrame}>
          <View style={styles.card}>
            <Text style={styles.title}>注册心轨账号</Text>
            <Text style={styles.subtitle}>注册后即可将日记同步到云端</Text>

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
              placeholder="密码（至少6位）"
              placeholderTextColor="#A08B63"
              style={styles.input}
            />

            <Pressable style={styles.primaryBtn} onPress={处理注册} disabled={加载中}>
              {加载中 ? (
                <ActivityIndicator color="#6F5324" />
              ) : (
                <Text style={styles.primaryBtnText}>注册</Text>
              )}
            </Pressable>
            <Pressable
              style={styles.secondaryBtn}
              onPress={onSwitchToLogin}
              disabled={加载中}
            >
              <Text style={styles.secondaryBtnText}>去登录</Text>
            </Pressable>

            {提示 ? <Text style={styles.hint}>{提示}</Text> : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FDFBF7",
  },
  header: {
    minHeight: 109,
    backgroundColor: "#F2C57E",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 18,
    paddingHorizontal: 16,
  },
  headerInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  headerBookIcon: {
    width: 32,
    height: 23,
    marginRight: 12,
  },
  headerTitle: {
    color: "#956B2A",
    fontSize: 20,
    fontWeight: "400",
    letterSpacing: -0.5,
    lineHeight: 28,
  },
  wrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  phoneFrame: {
    width: "100%",
    maxWidth: 375,
    height: 812,
    justifyContent: "center",
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
    backgroundColor: "#FAF3E9",
    padding: 18,
    shadowColor: "#000000",
    shadowOffset: { width: 1, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#8A6F3C",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#4E4639",
    marginBottom: 14,
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    backgroundColor: "#FFFDF9",
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: "#4E4639",
    marginBottom: 10,
  },
  primaryBtn: {
    borderRadius: 12,
    backgroundColor: "#F2C57E",
    alignItems: "center",
    paddingVertical: 12,
    marginTop: 6,
  },
  primaryBtnText: {
    color: "#6F5324",
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryBtn: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#C7B089",
    backgroundColor: "#FFFDF9",
    alignItems: "center",
    paddingVertical: 12,
    marginTop: 8,
  },
  secondaryBtnText: {
    color: "#8A6F3C",
    fontSize: 15,
    fontWeight: "700",
  },
  hint: {
    marginTop: 10,
    color: "#8A6F3C",
    fontSize: 13,
    lineHeight: 19,
  },
});


