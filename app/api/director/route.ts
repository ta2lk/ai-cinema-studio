import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

const systemPrompt = `You are a professional film director and screenplay breakdown assistant. Convert the user's idea into a production-ready short-film plan. Return ONLY valid JSON with this shape: {"title":string,"logline":string,"genre":string,"duration_seconds":number,"scenes":[{"time":string,"title":string,"description":string,"visual_prompt":string,"camera":string,"lighting":string,"audio":string,"transition":string}]}. Create 4 to 8 coherent scenes, with specific visual details and continuity. Write all values in the same language as the user's prompt. visual_prompt must be a detailed standalone prompt for an image/video generation model. Do not claim media was generated.`;

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object' || !('prompt' in body) || typeof body.prompt !== 'string') {
      return NextResponse.json({ error: 'صيغة الطلب غير صحيحة.' }, { status: 400 });
    }
    const prompt = body.prompt.trim();
    if (!prompt) return NextResponse.json({ error: 'اكتب فكرة الفيلم أولاً.' }, { status: 400 });
    if (prompt.length > 4000) return NextResponse.json({ error: 'يجب ألا تتجاوز الفكرة 4000 حرف.' }, { status: 413 });

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'محرك المخرج غير مفعّل. أضف OPENAI_API_KEY وOPENAI_MODEL في Environment Variables على Vercel، ثم أعد النشر. لم يتم إنشاء مخطط وهمي.' }, { status: 503 });
    }

    const baseUrl = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model, temperature: 0.7, response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }],
      }),
      signal: AbortSignal.timeout(90000), cache: 'no-store',
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      console.error('Director provider error:', upstream.status, detail.slice(0, 1000));
      return NextResponse.json({ error: upstream.status === 401 ? 'مفتاح API غير صالح.' : upstream.status === 429 ? 'تم تجاوز حد الاستخدام لدى مزود الذكاء الاصطناعي أو لا يوجد رصيد.' : `فشل مزود الذكاء الاصطناعي (HTTP ${upstream.status}).` }, { status: 502 });
    }

    const result = await upstream.json();
    const content = result?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') throw new Error('لم يُرجع النموذج محتوى صالحاً.');
    const plan = JSON.parse(content) as { title?: unknown; logline?: unknown; genre?: unknown; duration_seconds?: unknown; scenes?: unknown[] };
    if (!Array.isArray(plan.scenes) || plan.scenes.length < 4 || plan.scenes.length > 8) {
      throw new Error('صيغة مخطط المشاهد غير مكتملة. أعد المحاولة.');
    }
    const scenes = plan.scenes.map((scene: any, index: number) => {
      if (!scene || typeof scene !== 'object') throw new Error('بيانات أحد المشاهد غير صالحة.');
      const fields = ['time', 'title', 'description', 'visual_prompt', 'camera', 'lighting', 'audio', 'transition'];
      for (const field of fields) if (typeof scene[field] !== 'string' || !scene[field].trim()) throw new Error(`حقل ${field} مفقود في المشهد ${index + 1}.`);
      return Object.fromEntries(fields.map(field => [field, scene[field].trim()]));
    });

    return NextResponse.json({
      mode: 'ai',
      title: typeof plan.title === 'string' ? plan.title : 'مشروع فيلم جديد',
      logline: typeof plan.logline === 'string' ? plan.logline : '',
      genre: typeof plan.genre === 'string' ? plan.genre : '',
      duration_seconds: typeof plan.duration_seconds === 'number' && Number.isFinite(plan.duration_seconds) ? plan.duration_seconds : 60,
      model, scenes,
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Director route error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'حدث خطأ غير متوقع أثناء إعداد الفيلم.' }, { status: 500 });
  }
}
