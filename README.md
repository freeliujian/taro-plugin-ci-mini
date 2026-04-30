# taro-plugin-ci-mini

Taro 小程序 CI/CD 插件，用于在构建完成后自动上传二维码到飞书。

## 功能特性

- ✅ 自动上传小程序预览/上传二维码到飞书
- ✅ 支持通过飞书 API 发送图片消息通知
- ✅ 集成预览完成和上传完成钩子
- ✅ 完整的错误处理和日志输出

## 安装

```bash
npm install taro-plugin-ci-mini
```

## 配置

在 `taro` 配置文件中注册插件：

```javascript
// config/index.js
export default {
  plugins: [
    [
      'taro-plugin-ci-mini',
      {
        feishuWebhook: 'https://open.feishu.cn/open-apis/bot/v2/hook/xxx', // 必需
        feishuAppId: 'your_app_id',           // 可选
        feishuAppSecret: 'your_app_secret',   // 可选
        showQrCode: true,                     // 默认 true
        qrCodePath: 'path/to/preview.jpg',    // 二维码路径
      },
    ],
  ],
};
```

## 配置参数

| 参数 | 类型 | 必需 | 默认值 | 说明 |
|------|------|------|--------|------|
| `feishuWebhook` | `string` | ✅ | - | 飞书 Webhook 地址 |
| `feishuAppId` | `string` | ❌ | - | 飞书应用 ID（上传图片时需要） |
| `feishuAppSecret` | `string` | ❌ | - | 飞书应用密钥（上传图片时需要） |
| `showQrCode` | `boolean` | ❌ | `true` | 是否启用二维码上传功能 |
| `qrCodePath` | `string` | ❌ | `{outputPath}/preview.jpg` | 二维码文件路径 |

## 使用流程

```
小程序构建完成
    ↓
预览/上传完成钩子触发
    ↓
检查二维码文件是否存在
    ↓
获取飞书访问令牌
    ↓
上传二维码图片到飞书
    ↓
发送图片消息到飞书群
    ↓
完成通知
```

## 常见问题

### Q: 如何获取飞书 Webhook 地址？
A: 在飞书群中添加机器人，复制对应的 Webhook URL。

### Q: 图片上传失败怎么办？
A: 检查是否正确配置了 `feishuAppId` 和 `feishuAppSecret`。

### Q: 二维码文件不存在？
A: 确认 `qrCodePath` 指向正确的二维码文件路径。

## License

MIT