import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object' || !('prompt' in body) || typeof body.prompt !== 'string') {
      return NextResponse.json({ error: 'صيغة الطلب غير صحيحة.' }, { status: 400 });
    }

    const prompt = body.prompt.trim();
    if (!prompt) return NextResponse.json({ error: 'اكتب فكرة الفيلم أولاً.' }, { status: 400 });
    if (prompt.length > 2000) return NextResponse.json({ error: 'يجب ألا تتجاوز الفكرة 2000 حرف.' }, { status: 413 });

    const short = prompt.length > 100 ? prompt.slice(0, 100) + '…' : prompt;
    return NextResponse.json({
      mode: 'demo',
      scenes: [
        { time: '00:00', title: 'المشهد الافتتاحي', detail: 'لقطة تأسيسية للمكان والأجواء. ' + short },
        { time: '00:08', title: 'تقديم الشخصية', detail: 'لقطة متوسطة وحركة كاميرا هادئة لتعريف المشاهد بالشخصية.' },
        { time: '00:17', title: 'تطور الحدث', detail: 'لقطات تفصيلية وانتقال بصري يخدم إيقاع القصة.' },
        { time: '00:27', title: 'الذروة والخاتمة', detail: 'لقطة ختامية مع مساحة للموسيقى والتعليق الصوتي.' },
      ],
    }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'تعذر قراءة الطلب. أرسل JSON صالحاً.' }, { status: 400 });
  }
}
