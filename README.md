markdown
# 心轨 · MindTrack

一个融合了**备忘录的便捷**与**手账美学的温度**的电子日记 App。  
你可以在这里记录日常、贴上照片和贴纸，并借助每日一问和心情统计，温柔地看见自己。

> 不上架商店，只为自己和想分享的人设计。

---

## ✨ 四大核心板块

### 1️⃣ 记录 · 书写日常
- **用途**：自由记录今日见闻、灵感或任何你想留下的瞬间。
- **功能**：
  - 富文本编辑，支持换行、加粗等基础样式。
  - 插入手机相册中的照片，并支持缩放、移动。
  - 内置可爱贴纸素材库，可将贴纸拖拽叠放在图片或文字上方。
  - 自动保存草稿，避免丢失。
- **交互**：打开即写，写完即存。简洁但有温度的编辑界面。

### 2️⃣ 成长 · 每日一问
- **用途**：当你不知道写什么时，让 App 引导你进行一场自我对话。
- **功能**：
  - 每日推送一个关于自我的问题（如：“今天有什么小事让你心头一软？”）。
  - 问题下方为大面积回答输入区。
  - 可为本次回答选择一个**分类标签**（如 #工作 #关系 #情绪 #灵感），方便日后回顾。
  - 记录完成后，从一组可爱的表情中选择**今日心情**（😊😐😔😡😴 等）。
- **设计理念**：降低记录门槛，把“写日记”变成“回答一个问题”。

### 3️⃣ 统计 · 心情月历
- **用途**：通过颜色直观地看见自己一个月以来的情绪流动。
- **功能**：
  - 以月为单位，展示一个 **30 个色块组成的网格**（根据当月天数自动适配）。
  - 每一天的色块颜色，由当日在“成长”板块中标记的心情决定。
    - 预设颜色映射（可自定义）：
      - 😊 愉悦 → 樱花粉 `#FFB7B2`
      - 😐 平静 → 淡灰紫 `#E2D5E6`
      - 😔 悲伤 → 雾霾蓝 `#AEC6CF`
      - 😡 愤怒 → 珊瑚红 `#FF9A8B`
      - 😴 疲惫 → 浅杏色 `#FDD998`
      - ... 更多心情可扩展。
  - **智能反馈**：根据本月好心情/坏心情的数量占比，App 会显示一句温暖的话语。
    - 好心情居多 → “最近状态不错呀，继续保持这份轻盈。”
    - 负面情绪较多 → “辛苦了，这个月不容易。试着对自己说一句‘没关系’吧。”
    - 平衡 → “生活有起有落，这就是真实的你。”
- **交互**：点击任意色块可跳转查看当天的日记内容。

### 4️⃣ 我的 · 个人中心
- **用途**：常规的应用设置与账号管理。
- **功能**：
  - **账号系统**：支持邮箱/手机号注册登录（使用 Firebase 或 Supabase 等 BaaS）。
  - **个人资料**：修改头像、昵称、密码。
  - **数据管理**：日记备份（导出为 JSON / Markdown）、跨设备同步（登录后自动同步）。
  - **应用设置**：提醒时间、主题切换（浅色/深色/手账奶油色）、Face ID / 指纹解锁。
  - **关于**：版本信息、用户协议、反馈入口。

---

## 🛠️ 技术栈选型

| 类别 | 技术 | 说明 |
|:---|:---|:---|
| 框架 | React Native + Expo | 快速开发，方便真机预览 |
| 语言 | TypeScript | 类型安全，减少低级错误 |
| 导航 | React Navigation (Bottom Tabs) | 底部四个标签页切换 |
| 本地存储 | AsyncStorage | 离线存储日记草稿和设置 |
| 后端/同步 | Firebase (Authentication + Firestore) | 登录注册、数据云同步（轻量免费额度足够） |
| 图片选择 | expo-image-picker | 从相册选取照片 |
| 图片手势 | react-native-gesture-handler + Reanimated | 实现贴纸拖拽、缩放、旋转 |
| 日期处理 | dayjs | 轻量级日期格式化 |
| 状态管理 | Zustand 或 Context API | 管理用户登录状态、主题偏好 |
| UI 组件 | 自定义组件 + 少量 NativeBase | 保持界面统一可爱 |

---

## 📱 页面结构与文件规划
src/
├── assets/
│ ├── stickers/ # 贴纸图片素材
│ └── fonts/ # 可爱字体（可选）
├── components/
│ ├── common/ # 通用组件（按钮、卡片、输入框）
│ ├── journal/ # 记录板块专用组件（富文本编辑器、贴纸图层）
│ └── stats/ # 统计板块专用组件（心情色块网格）
├── screens/
│ ├── RecordScreen.tsx # 底部 Tab 1 - 记录
│ ├── GrowthScreen.tsx # 底部 Tab 2 - 成长
│ ├── StatsScreen.tsx # 底部 Tab 3 - 统计
│ └── ProfileScreen.tsx # 底部 Tab 4 - 我的
├── navigation/
│ └── BottomTabNavigator.tsx
├── services/
│ ├── firebase.ts # Firebase 初始化与认证
│ └── diaryService.ts # 日记 CRUD 与同步
├── stores/
│ └── userStore.ts # 用户状态管理（Zustand）
├── utils/
│ ├── theme.ts # 全局颜色、字体、间距
│ ├── questions.ts # 每日一问题库
│ └── moodColors.ts # 心情 → 颜色映射
├── types/
│ └── diary.ts # TypeScript 类型定义
└── App.tsx

text

---

## 📊 核心数据模型

```typescript
// 用户信息
interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
}

// 日记条目
interface DiaryEntry {
  id: string;
  userId: string;             // 关联用户
  date: string;               // YYYY-MM-DD
  type: 'free' | 'question';  // 自由记录 或 每日一问
  content: string;            // 文字内容（可包含简单HTML标签）
  images: string[];           // 图片本地路径或云存储URL
  stickers: StickerData[];    // 贴纸的位置、旋转、缩放数据
  questionId?: string;        // 如果是每日一问，记录问题ID
  category?: string;          // 分类标签（用户自定义）
  mood?: string;              // 心情标识符，如 'happy', 'sad', 'angry'
  createdAt: number;          // 时间戳
  updatedAt: number;
}

// 贴纸数据（用于渲染还原）
interface StickerData {
  id: string;
  uri: string;                // 贴纸图片地址
  x: number;                  // 相对位置
  y: number;
  width: number;
  height: number;
  rotation: number;           // 角度
  zIndex: number;
}
🚀 本地开发与预览
克隆项目并安装依赖

bash
git clone <your-repo-url>
cd mindtrack-journal
npm install
配置 Firebase

在 Firebase 控制台 创建项目。

启用 Authentication（邮箱/密码登录）和 Firestore Database。

下载 google-services.json (Android) 和 GoogleService-Info.plist (iOS) 放入项目根目录。

按 Expo 文档配置 @react-native-firebase/app。

启动开发服务器

bash
npx expo start
在手机上预览

安装 Expo Go App，扫描终端二维码即可实时调试。

📦 构建独立安装包（不上架商店）
Android APK
bash
eas build -p android --profile preview
构建完成后下载 APK 文件，传输到手机直接安装。

iOS (个人设备，需 Apple ID)
bash
eas build -p ios --profile development
通过个人 Apple ID 签名，有效期 7 天（可续签）。

🎨 设计系统速览
主色调：奶油白 #FDFBF7，搭配柔和的粉、蓝、黄点缀。

字体：系统默认无衬线字体，标题可选用 Pacifico 或 Gaegu 增加手账感。

圆角：全局使用 16px 大圆角。

阴影：轻柔的 elevation 或 shadow，营造纸张叠放感。

📝 每日一问题库示例
typescript
export const DAILY_QUESTIONS = [
  "今天有什么小事让你心头一软？",
  "如果今天是一部电影，它的名字会是什么？",
  "你最近一次感到骄傲是因为什么？",
  "今天你学到了什么新东西？",
  "闭上眼睛，此刻脑海里出现的第一个画面是什么？",
  // ... 更多
];
🧩 未来可拓展方向
手写涂鸦功能（基于 react-native-sketch-canvas）

更多贴纸包（可内购或自行导入）

年度回顾视频（类似 Spotify Wrapped）

日记模板市场（用户共享手账版式）

离线备份到 iCloud / Google Drive

开始记录吧，你的每一天都值得被温柔安放。 🌿

text

