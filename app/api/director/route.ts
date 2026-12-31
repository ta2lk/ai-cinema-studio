import { NextResponse } from 'next/server';
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt) return NextResponse.json({ error: 'اكتب فكرة الفيلم أولاً.' }, { status: 400 });
    const short = prompt.length > 100 ? prompt.slice(0, 100) + '…' : prompt;
    return NextResponse.json({ mode: 'demo', scenes: [
      { time: '00:00', title: 'المشهد الافتتاحي', detail: 'لقطة تأسيسية للمكان والأجواء. ' + short },
      { time: '00:08', title: 'تقديم الشخصية', detail: 'لقطة متوسطة وحركة كاميرا هادئة لتعريف المشاهد بالشخصية.' },
      { time: '00:17', title: 'تطور الحدث', detail: 'لقطات تفصيلية وانتقال بصري يخدم إيقاع القصة.' },
      { time: '00:27', title: 'الذروة والخاتمة', detail: 'لقطة ختامية مع مساحة للموسيقى والتعليق الصوتي.' }
    ]});
  } catch { return NextResponse.json({ error: 'تعذر قراءة الطلب.' }, { status: 400 }); }
}
