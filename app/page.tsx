'use client';

import { useState } from 'react';

type Scene = {
  time: string; title: string; description: string; visual_prompt: string;
  camera: string; lighting: string; audio: string; transition: string;
};
type Plan = { title: string; logline: string; genre: string; duration_seconds: number; model: string; scenes: Scene[] };

const initialPrompt = 'اصنع فيلماً واقعياً قصيراً عن رجل يسير وحيداً في شوارع إسطنبول ليلاً تحت المطر. تصوير سينمائي، قصة مؤثرة، وموسيقى هادئة.';

export default function Home() {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  async function createPlan() {
    if (!prompt.trim()) { setError('اكتب فكرة الفيلم أولاً.'); return; }
    setBusy(true); setError(''); setPlan(null);
    try {
      const response = await fetch('/api/director', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'تعذر إنشاء مخطط الفيلم.');
      setPlan(data as Plan);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ غير متوقع.');
    } finally { setBusy(false); }
  }

  async function copy(text: string, key: string) {
    try { await navigator.clipboard.writeText(text); setCopied(key); }
    catch { setError('تعذر النسخ. تحقق من صلاحية الحافظة في المتصفح.'); }
  }

  return <main className="app-shell">
    <aside className="sidebar">
      <div className="brand-mark">✦</div>
      <div className="brand-name">TA2LK <span>CINEMA</span></div>
      <div className="side-caption">AI FILM PRODUCTION</div>
      <div className="side-line" />
      <div className="side-active"><span>◈</span> المخرج الذكي</div>
      <div className="side-muted">قريباً</div>
      <div className="side-item">▤　 غرفة المونتاج</div>
      <div className="side-item">▧　 مكتبة الوسائط</div>
      <div className="side-item">▣　 مشاريعي</div>
      <div className="sidebar-bottom"><i /> محرك المخرج عبر API آمن</div>
    </aside>

    <section className="workspace">
      <header className="topbar"><div>مساحة الإنتاج <span>/</span> المخرج الذكي</div><div className="top-pill">AI DIRECTOR <b>●</b></div></header>
      <div className="content">
        <div className="eyebrow">PRE-PRODUCTION STUDIO · 01</div>
        <h1>من فكرة… إلى <em>رؤية سينمائية.</em></h1>
        <p className="intro">اكتب فكرتك. سيحوّلها المخرج الذكي إلى مخطط إنتاج يتضمن المشاهد، وصف التوليد البصري، حركة الكاميرا، الإضاءة والصوت.</p>

        <section className="brief-panel">
          <div className="panel-heading"><div><span className="step">01</span><b>رؤية الفيلم</b></div><span className="counter">{prompt.length} / 4000</span></div>
          <textarea value={prompt} maxLength={4000} onChange={e => setPrompt(e.target.value)} placeholder="صف القصة، الشخصيات، المكان، الزمن، الأسلوب البصري والمزاج..." />
          <div className="panel-footer"><span>اكتب بالعربية أو الإنجليزية</span><button className="generate" onClick={createPlan} disabled={busy}>{busy ? <><span className="spinner" /> جارٍ إخراج الفيلم...</> : '✦　 أنشئ مخطط الإنتاج'}</button></div>
        </section>

        {error && <div className="error-box"><b>تعذر إكمال الطلب</b><p>{error}</p>{error.includes('OPENAI_API_KEY') && <small>أضف المفتاح في Vercel → Settings → Environment Variables، ثم أعد النشر.</small>}</div>}

        {plan && <section className="results">
          <div className="result-head"><div><div className="eyebrow">DIRECTOR'S TREATMENT</div><h2>{plan.title}</h2><p>{plan.logline}</p></div><button className="outline" onClick={() => copy(JSON.stringify(plan, null, 2), 'all')}>{copied === 'all' ? 'تم النسخ ✓' : 'نسخ المخطط كاملاً'}</button></div>
          <div className="meta-row"><span>{plan.genre}</span><span>{plan.duration_seconds} ثانية</span><span>{plan.scenes.length} مشاهد</span><span>النموذج: {plan.model}</span></div>
          <div className="scene-heading"><div><div className="eyebrow">SHOT LIST</div><h3>تفصيل المشاهد</h3></div><span>02 / PRODUCTION PLAN</span></div>
          <div className="scene-grid">{plan.scenes.map((scene, index) => <article className="scene-card" key={index}>
            <div className="scene-top"><span>SCENE {String(index + 1).padStart(2, '0')}</span><time>{scene.time}</time></div>
            <h3>{scene.title}</h3><p className="scene-description">{scene.description}</p>
            <div className="prompt-box"><div className="prompt-label">VISUAL GENERATION PROMPT</div><p>{scene.visual_prompt}</p><button onClick={() => copy(scene.visual_prompt, String(index))}>{copied === String(index) ? 'تم النسخ ✓' : 'نسخ وصف التوليد'}</button></div>
            <div className="technical-grid"><div><small>حركة الكاميرا</small><p>{scene.camera}</p></div><div><small>الإضاءة</small><p>{scene.lighting}</p></div><div><small>الصوت</small><p>{scene.audio}</p></div><div><small>الانتقال</small><p>{scene.transition}</p></div></div>
          </article>)}</div>
          <div className="honest-note">هذه مرحلة التخطيط النصي. لم يتم توليد صور أو فيديو بعد؛ ربط محركات التوليد والمونتاج هو المرحلة التالية.</div>
        </section>}

        {!plan && !busy && <div className="empty-state"><span>✧</span><b>بانتظار رؤيتك</b><p>سيظهر هنا ملف الإخراج السينمائي بعد تحليل فكرتك.</p></div>}
        <footer>TA2LK CINEMA STUDIO <span>·</span> BUILT FOR FILMMAKERS</footer>
      </div>
    </section>
  </main>;
}
