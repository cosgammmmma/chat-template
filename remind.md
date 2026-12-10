# 装机前提醒清单

## 必做（不做就会在真机上翻车）

- [ ] **决定 API 路由方案**：`/api/chat` 是服务端路由，打进 APK 后不存在。二选一：
  - A. 部署到 EAS Hosting（`EXPO_UNSTABLE_DEPLOY_SERVER=1`），app 里改成完整 URL
  - B. 客户端直连模型 API，删掉 `chat+api.ts`（BYOK 场景推荐，无服务器维护）
- [ ] 补 `eas.json`：

  ```json
  {
    "build": {
      "preview": { "android": { "buildType": "apk" } },
      "production": {}
    }
  }
  ```

- [ ] `app.json` 补 image-picker 权限文案，否则选图闪退：
  - iOS: `NSPhotoLibraryUsageDescription`
  - Android 13+: `READ_MEDIA_IMAGES`
- [ ] 确认 `tsconfig.json` 有 `strict: true`，且 `bunx tsc --noEmit` 零错误
- [ ] 服务端的 `OPENAI_API_KEY` **不要**加 `EXPO_PUBLIC_` 前缀（会打进 bundle 被扒走）

## 跑一遍再打包

```bash
bunx tsc --noEmit
bunx expo lint
eas build -p android --profile preview
```

## 真机手动 checklist

- [ ] 首次启动能配 API key，保存后发消息有流式回复
- [ ] markdown / 代码块渲染正常
- [ ] 断网、key 错误 → 有错误提示，不卡死
- [ ] 选图附件能打开相册
- [ ] 杀 App 重开，apiKey 还在
- [ ] 深色模式切换不炸

## 可选

- [ ] apiKey 换 `expo-secure-store` 存（上架再做，自用 AsyncStorage 够了）
- [ ] `api-config.tsx` 的 `catch { return null }` 加一行 `console.warn`
- [ ] 装 `jest-expo` + `@testing-library/react-native`，只给 `getTextFromParts` 这类纯函数写测试，组件不测
