import { IPluginContext } from "@tarojs/service";
import axios from "axios";
const fs = require("fs");
const path = require("path");
const FormData = require("form-data");

interface IPluginOptions {
  feishuWebhook: string; 
  feishuAppId?: string;
  feishuAppSecret?: string; 
  showQrCode?: boolean;
  qrCodePath?: string; 
}

export default (ctx: IPluginContext, pluginOpts: IPluginOptions) => {
  const defaultOptions: Partial<IPluginOptions> = {
    showQrCode: true,
    qrCodePath: path.join(ctx.paths.outputPath, "preview.jpg"),
  };

  const options: IPluginOptions = {
    ...defaultOptions,
    ...pluginOpts,
  } as IPluginOptions;

  if (!options.feishuWebhook) {
    console.warn(
      "taro-plugin-ci-mini: 未配置飞书webhook地址，插件将不会发送任何消息"
    );
    return;
  }

  // 获取飞书访问令牌
  const getFeishuAccessToken = async (): Promise<string | null> => {
    if (!options.feishuAppId || !options.feishuAppSecret) {
      console.warn(
        "taro-plugin-ci-mini: 未配置飞书App ID和Secret，无法上传图片"
      );
      return null;
    }

    try {
      const response = await axios.post(
        "https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal",
        {
          app_id: options.feishuAppId,
          app_secret: options.feishuAppSecret,
        }
      );
      return response.data.tenant_access_token;
    } catch (error) {
      console.error(
        "taro-plugin-ci-mini: 获取飞书访问令牌失败",
        error instanceof Error ? error.message : String(error)
      );
      return null;
    }
  };

  // 上传图片到飞书并获取image_key
  const uploadImageToFeishu = async (
    imagePath: string
  ): Promise<string | null> => {
    const accessToken = await getFeishuAccessToken();
    if (!accessToken) return null;

    try {
      const formData = new FormData();
      formData.append("image_type", "message");
      formData.append("image", fs.createReadStream(imagePath), {
        filename: path.basename(imagePath),
      });

      const response = await axios.post(
        "https://open.feishu.cn/open-apis/im/v1/images",
        formData,
        {
          headers: {
            ...formData.getHeaders(),
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );
      return response.data.data.image_key;
    } catch (error) {
      console.error(
        "taro-plugin-ci-mini: 上传图片到飞书失败",
        error instanceof Error ? error.message : String(error)
      );
      return null;
    }
  };

  // 发送图片消息到飞书
  const sendFeishuImage = async (imageKey: string) => {
    const accessToken = await getFeishuAccessToken();
    if (!accessToken) return null;
    // 编入自己的ID
    const data = {
      receive_id: "",
      receive_id_type: "chat_id",
      msg_type: "image",
      content: JSON.stringify({
        image_key: imageKey
      })
    };

    try {
      const response = await axios.post(options.feishuWebhook, data, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        }
      });
      console.log("小程序上传成功啦！🎉", response.data);
    } catch (error) {
      console.error(
        "小程序上传失败，请检查！⚠️",
        error.response?.data || error.message
      );
    }
  };

  // 处理图片发送逻辑
  const handleImageSending = async () => {
    if (!options.showQrCode || !options.qrCodePath) return;
    
    if (fs.existsSync(options.qrCodePath)) {
      try {
        const imageKey = await uploadImageToFeishu(options.qrCodePath);
        if (imageKey) {
          await sendFeishuImage(imageKey);
        }
      } catch (error) {
        ctx.logger.warn("taro-plugin-ci-mini: 二维码处理失败", 
          error instanceof Error ? error.message : String(error));
      }
    } else {
      console.warn(
        `taro-plugin-ci-mini: 二维码文件不存在: ${options.qrCodePath}`
      );
    }
  };

  // 注册预览完成钩子
  ctx.register({
    name: "onPreviewComplete",
    fn: async ({ success }) => {
      if (success) {
        await handleImageSending();
      }
    },
  });

  // 注册上传完成钩子
  ctx.register({
    name: "onUploadComplete",
    fn: async ({ success }) => {
      if (success) {
        await handleImageSending();
      }
    },
  });
};