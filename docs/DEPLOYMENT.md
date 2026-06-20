# 正式部署步骤

## 1. 域名和 Cloudflare

1. 购买域名并把 DNS 交给 Cloudflare 管理。
2. 创建 Cloudflare Pages 项目，把本项目的静态前端目录部署上去。
3. 配置自定义域名和 HTTPS。
4. 创建 Worker 项目，用于支付、Webhook、视频上传和邮件接口。

## 2. Supabase Pro

1. 新建 Supabase 项目，选择离主要用户较近的区域。
2. 在 SQL Editor 执行 `supabase/schema.sql`。
3. 配置 Auth 的 Site URL、Redirect URLs 和邮件模板。
4. 前端只使用 anon key；Worker 使用 service role key。
5. 生产前复核所有 RLS，特别是课程视频 UID、订单、作业和企业数据。

## 3. Stripe

1. 创建 Stripe 商户账号，先使用测试模式。
2. 在 Worker 设置 `STRIPE_SECRET_KEY`。
3. 在 Stripe Dashboard 创建 Webhook，地址为：
   `https://你的-worker域名/api/stripe/webhook`
4. 订阅至少 `checkout.session.completed`、退款相关事件。
5. 把 Webhook signing secret 保存为 Worker Secret。
6. 完成测试卡、支付成功、取消、重复 Webhook、退款和拒付测试。

## 4. Cloudflare Stream

1. 开通 Stream，并创建仅包含 Stream 权限的 API Token。
2. 在 Worker 配置 Account ID 和 Token。
3. 运营后台调用 `/api/stream/direct-upload` 获取一次性上传地址。
4. 上传完成后把 Stream UID 保存到 `lessons.stream_uid`。
5. 付费课程启用 signed URLs，不要把永久公开播放地址写进页面。

## 5. Resend

1. 验证发件域名并配置 SPF、DKIM。
2. 设置 Worker 的 `RESEND_API_KEY`、`EMAIL_FROM`、`ADMIN_EMAIL`。
3. 实现邮箱验证、订单确认、退款、作业反馈和证书通知模板。

## 6. Worker 部署

```bash
cd worker
npm install
cp wrangler.toml.example wrangler.toml
npx wrangler login
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put STRIPE_SECRET_KEY
npx wrangler secret put STRIPE_WEBHOOK_SECRET
npx wrangler secret put CLOUDFLARE_ACCOUNT_ID
npx wrangler secret put CLOUDFLARE_STREAM_TOKEN
npx wrangler secret put RESEND_API_KEY
npx wrangler deploy
```

## 7. 从演示模式切换到真实模式

需要把 `assets/app.js` 中以下本地逻辑替换为 API 调用：

- 登录和注册 → Supabase Auth
- 课程列表 → Supabase `courses/sections/lessons`
- 报名支付 → Worker `/api/checkout`
- 支付成功 → Stripe Webhook 创建 enrollment
- 进度 → Supabase `lesson_progress`
- 新建课程 → 管理员 Worker API
- 企业咨询 → Worker `/api/business-lead`

建议不要直接在现有单文件脚本上持续扩展。验证原型后，迁移到 React/Next.js 或 Vue/Nuxt，并保留相同的数据结构和 API 边界。
