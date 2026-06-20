# 无畏 Academy：无畏 Academy 在线学习平台 MVP

这是一个可直接打开体验的中文在线教育网站原型，并附带 Cloudflare Workers、Supabase、Stripe、Cloudflare Stream 和 Resend 的生产接入骨架。

## 立即体验

直接双击 `index.html`，或在项目目录运行：

```bash
python3 -m http.server 8080
```

然后打开 `http://localhost:8080`。

演示功能：

- 首页、课程搜索和筛选
- 课程详情、课程大纲和试看入口
- 注册/登录模拟
- 优惠码和支付模拟（优惠码 `DEMO10`）
- 学习播放器页面和进度保存
- 学习中心和证书完成状态
- 企业培训页面
- 运营后台、新建课程和基础数据表

演示数据保存在浏览器 `localStorage` 中。清除浏览器站点数据即可重置。

## 项目目录

- `index.html`、`assets/`：无构建依赖的前端演示
- `supabase/schema.sql`：生产数据库结构和基础 RLS
- `worker/`：Cloudflare Worker API 骨架
- `.env.example`：需要配置的服务密钥
- `docs/DEPLOYMENT.md`：正式上线步骤
- `docs/PRODUCTION_CHECKLIST.md`：上线前检查表

## 重要说明

当前下载包是“可操作产品原型 + 生产接入骨架”，不是已经连接真实商户账号的线上系统。以下功能需要你自行创建服务账号并提供密钥后才能生效：

- Supabase Auth 和数据库
- Stripe 真实支付、退款与 Webhook
- Cloudflare Stream 视频上传和受保护播放
- Resend 交易邮件
- 域名、DNS、部署和监控

不要把 `SUPABASE_SERVICE_ROLE_KEY`、`STRIPE_SECRET_KEY` 等私钥放进浏览器代码或提交到公开仓库。
