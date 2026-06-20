import { Hono } from 'hono';

interface Env {
  APP_ORIGIN: string;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
  STRIPE_SUCCESS_URL: string;
  STRIPE_CANCEL_URL: string;
  CLOUDFLARE_ACCOUNT_ID: string;
  CLOUDFLARE_STREAM_TOKEN: string;
  RESEND_API_KEY: string;
  EMAIL_FROM: string;
  ADMIN_EMAIL: string;
}

const app = new Hono<{ Bindings: Env }>();
app.use('/api/*', async (c, next) => {
  const origin = c.req.header('origin') || '';
  if (c.req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: {
      'access-control-allow-origin': origin === c.env.APP_ORIGIN ? origin : c.env.APP_ORIGIN,
      'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
      'access-control-allow-headers': 'content-type,authorization',
      'access-control-max-age': '86400'
    }});
  }
  await next();
  if (origin === c.env.APP_ORIGIN) c.header('access-control-allow-origin', origin);
});

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } });

async function supabase(env: Env, path: string, init: RequestInit = {}) {
  return fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': 'application/json',
      prefer: 'return=representation',
      ...(init.headers || {})
    }
  });
}

app.get('/api/health', c => c.json({ ok: true, service: 'course-platform-api' }));

// 创建 Stripe Checkout。生产版本应从经过验证的登录会话读取 userId，不能信任浏览器传入。
app.post('/api/checkout', async c => {
  const body = await c.req.json<{ courseId: string; userId: string }>();
  if (!body.courseId || !body.userId) return c.json({ error: '缺少 courseId 或 userId' }, 400);

  const courseRes = await supabase(c.env, `courses?id=eq.${encodeURIComponent(body.courseId)}&select=id,title,price_cents,currency,status`);
  const courses = await courseRes.json<any[]>();
  const course = courses[0];
  if (!course || course.status !== 'published') return c.json({ error: '课程不存在或未发布' }, 404);

  const params = new URLSearchParams();
  params.set('mode', 'payment');
  params.set('success_url', `${c.env.STRIPE_SUCCESS_URL}?session_id={CHECKOUT_SESSION_ID}`);
  params.set('cancel_url', c.env.STRIPE_CANCEL_URL);
  params.set('line_items[0][quantity]', '1');
  params.set('line_items[0][price_data][currency]', course.currency.toLowerCase());
  params.set('line_items[0][price_data][unit_amount]', String(course.price_cents));
  params.set('line_items[0][price_data][product_data][name]', course.title);
  params.set('metadata[course_id]', course.id);
  params.set('metadata[user_id]', body.userId);

  const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { authorization: `Bearer ${c.env.STRIPE_SECRET_KEY}`, 'content-type': 'application/x-www-form-urlencoded' },
    body: params
  });
  const session = await stripeRes.json<any>();
  if (!stripeRes.ok) return c.json({ error: session.error?.message || '创建支付失败' }, 502);
  return c.json({ id: session.id, url: session.url });
});

// Stripe Webhook 验签。支持常用的 v1 HMAC SHA-256 签名格式。
app.post('/api/stripe/webhook', async c => {
  const payload = await c.req.text();
  const signature = c.req.header('stripe-signature') || '';
  const parts = Object.fromEntries(signature.split(',').map(x => x.split('=')));
  const timestamp = parts.t;
  const expected = parts.v1;
  if (!timestamp || !expected) return c.text('invalid signature', 400);
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return c.text('expired signature', 400);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(c.env.STRIPE_WEBHOOK_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${timestamp}.${payload}`));
  const actual = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
  if (actual.length !== expected.length || !actual.split('').every((ch, i) => ch === expected[i])) return c.text('invalid signature', 400);

  const event = JSON.parse(payload);
  if (event.type === 'checkout.session.completed') {
    const s = event.data.object;
    const order = {
      user_id: s.metadata.user_id,
      course_id: s.metadata.course_id,
      stripe_checkout_session_id: s.id,
      stripe_payment_intent_id: s.payment_intent,
      amount_cents: s.amount_total,
      currency: String(s.currency || 'eur').toUpperCase(),
      status: 'paid',
      paid_at: new Date().toISOString()
    };
    const orderRes = await supabase(c.env, 'orders?on_conflict=stripe_checkout_session_id', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=representation' }, body: JSON.stringify(order) });
    const rows = await orderRes.json<any[]>();
    const saved = rows[0];
    if (saved) await supabase(c.env, 'enrollments?on_conflict=user_id,course_id', { method: 'POST', headers: { prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: order.user_id, course_id: order.course_id, order_id: saved.id }) });
  }
  return c.text('ok');
});

// 获取 Cloudflare Stream 一次性上传地址，避免视频经过你自己的服务器。
app.post('/api/stream/direct-upload', async c => {
  const body = await c.req.json<{ maxDurationSeconds?: number }>();
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${c.env.CLOUDFLARE_ACCOUNT_ID}/stream/direct_upload`, {
    method: 'POST',
    headers: { authorization: `Bearer ${c.env.CLOUDFLARE_STREAM_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ maxDurationSeconds: body.maxDurationSeconds || 7200, requireSignedURLs: true })
  });
  return new Response(res.body, { status: res.status, headers: { 'content-type': 'application/json' } });
});

// 企业演示申请邮件
app.post('/api/business-lead', async c => {
  const body = await c.req.json<{ name: string; email: string; teamSize: string }>();
  if (!body.name || !body.email) return c.json({ error: '姓名和邮箱必填' }, 400);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${c.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: c.env.EMAIL_FROM, to: [c.env.ADMIN_EMAIL], subject: `企业培训咨询：${body.name}`, html: `<p>姓名：${body.name}</p><p>邮箱：${body.email}</p><p>团队人数：${body.teamSize || '未填写'}</p>` })
  });
  return new Response(res.body, { status: res.status, headers: { 'content-type': 'application/json' } });
});

app.notFound(c => c.json({ error: 'Not found' }, 404));
export default app;
