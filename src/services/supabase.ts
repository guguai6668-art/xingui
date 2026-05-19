import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { createClient } from "@supabase/supabase-js";

/** 从 Expo 配置读取 Supabase 信息 */
type Supabase扩展配置 = {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
};

const 额外配置 = (Constants.expoConfig?.extra ?? {}) as Supabase扩展配置;

const supabaseUrl = 额外配置.supabaseUrl ?? "";
const supabaseAnonKey =
  额外配置.supabaseAnonKey ?? "sb_publishable_gcrr2B_nJYClJ0QpN4vAMQ_uAwdlYd8";

if (!supabaseUrl || supabaseUrl.includes("请替换为你的项目ID")) {
  throw new Error(
    "请先在 app.json 的 expo.extra.supabaseUrl 中填写你的 Supabase 项目地址"
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
