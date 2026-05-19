import React, { useState } from "react";
import {
  ActivityIndicator,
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

export default function LoginScreen() {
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
      const { error } = await supabase.auth.signUp({
        email: 邮箱.trim(),
        password: 密码,
      });
      if (error) {
        set提示(`注册失败：${error.message}`);
        return;
      }
      const { error: 登录错误 } = await supabase.auth.signInWithPassword({
        email: 邮箱.trim(),
        password: 密码,
      });
      if (登录错误) {
        set提示(`注册成功，但自动登录失败：${登录错误.message}`);
        return;
      }
      set提示("注册成功并已自动登录");
    } catch (err) {
      set提示(err instanceof Error ? err.message : "注册失败");
    } finally {
      set加载中(false);
    }
  };

  const 处理登录 = async () => {
    if (!邮箱 || !密码) {
      set提示("请先输入邮箱和密码");
      return;
    }
    try {
      set加载中(true);
      set提示("");
      const { error } = await supabase.auth.signInWithPassword({
        email: 邮箱.trim(),
        password: 密码,
      });
      if (error) {
        set提示(`登录失败：${error.message}`);
        return;
      }
      set提示("登录成功，正在进入日记页...");
    } catch (err) {
      set提示(err instanceof Error ? err.message : "登录失败");
    } finally {
      set加载中(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.wrap}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.card}>
          <Text style={styles.title}>欢迎来到心轨</Text>
          <Text style={styles.subtitle}>登录后即可保存并同步你的日记</Text>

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

          <Pressable style={styles.primaryBtn} onPress={处理登录} disabled={加载中}>
            {加载中 ? (
              <ActivityIndicator color="#6F5324" />
            ) : (
              <Text style={styles.primaryBtnText}>登录</Text>
            )}
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={处理注册} disabled={加载中}>
            <Text style={styles.secondaryBtnText}>注册</Text>
          </Pressable>

          {提示 ? <Text style={styles.hint}>{提示}</Text> : null}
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
  wrap: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    backgroundColor: "#FAF3E9",
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#8A6F3C",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: "#6F634C",
    marginBottom: 12,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    backgroundColor: "#FFFDF9",
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: "#4E4639",
    marginBottom: 10,
  },
  primaryBtn: {
    borderRadius: 12,
    backgroundColor: "#F2C57E",
    alignItems: "center",
    paddingVertical: 12,
    marginTop: 4,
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
  },
});
