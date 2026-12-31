'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type Scene = { time: string; title: string; detail: string };
type Media = { id: string; name: string; kind: 'فيديو' | 'صوت' | 'صورة'; url: string; duration: number; mime: string };

const starter: Scene[] = [
  { time: '00:00', title: 'افتتاحية — شوارع إسطنبول', detail: 'لقطة واسعة، مطر خفيف، إضاءة ليلية.' },
  { time: '00:08', title: 'الشخصية الرئيسية', detail: 'لقطة متوسطة تتبع حركة البطل.' },
  { time: '00:17', title: 'لحظة التحول', detail: 'اقتراب بطيء وتباين سينمائي.' },
];

const MAX_FILE_SIZE = 100 * 1024 * 1024;

export default function Home() {
  const [tab, setTab] = useState('studio');
  const [prompt, setPrompt] = useState('اصنع فيلماً واقعياً قصيراً عن رجل يسير وحيداً في شوارع إسطنبول ليلاً تحت المطر. تصوير سينمائي وموسيقى هادئة.');
  const [scenes, setScenes] = useState<Scene[]>(starter);
  const [media, setMedia] = useState<Media[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('الاستوديو جاهز لاستقبال فكرتك.');
  const [project, setProject] = useState('فيلم إسطنبول — مشهد ليلي');
  const fileRef = useRef<HTMLInputElement>(null);
  const total = useMemo(() => media.reduce((n, item) => n + item.duration, 0), [media]);
  const selected = media.find(item => item.id === selectedId);

  useEffect(() => () => {
    media.forEach(item => URL.revokeObjectURL(item.url));
  // Object URLs belong to the current page session and are released on unmount.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function importFiles(list: FileList | null) {
    if (!list) return;
    const accepted: Media[] = [];
    const rejected: string[] = [];
    Array.from(list).forEach(file => {
      const supported = file.type.startsWith('image/') || file.type.startsWith('video/') || file.type.startsWith('audio/');
      if (!supported) { rejected.push(file.name + ' (نوع غير مدعوم)'); return; }
      if (file.size > MAX_FILE_SIZE) { rejected.push(file.name + ' (أكبر من 100MB)'); return; }
      const kind: Media['kind'] = file.type.startsWith('video/') ? 'فيديو' : file.type.startsWith('audio/') ? 'صوت' : 'صورة';
      accepted.push({ id: crypto.randomUUID(), name: file.name, kind, url: URL.createObjectURL(file), duration: kind === 'فيديو' ? 8 : kind === 'صوت' ? 5 : 0, mime: file.type });
    });
    if (accepted.length) {
      setMedia(old => [...old, ...accepted]);
      setSelectedId(old => old || accepted[0].id);
    }
    setNotice(accepted.length ? 'أُضيف ' + accepted.length + ' ملف. ' + (rejected.length ? 'تعذّر إضافة: ' + rejected.join('، ') : '') : 'لم تتم إضافة ملفات. ' + rejected.join('، '));
    if (fileRef.current) fileRef.current.value = '';
  }

  function removeMedia(id: string) {
    const item = media.find(entry => entry.id === id);
    if (!item) return;
    URL.revokeObjectURL(item.url);
    setMedia(old => old.filter(entry => entry.id !== id));
    if (selectedId === id) setSelectedId(media.find(entry => entry.id !== id)?.id || '');
    setNotice('تمت إزالة الملف من مكتبة الجلسة.');
  }

  async function plan() {
    if (!prompt.trim()) { setNotice('اكتب فكرة الفيلم أولاً.'); return; }
    setBusy(true);
    setNotice('يتم إعداد مخطط المشاهد التجريبي…');
    try {
      const res = await fetch('/api/director', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر إنشاء الخطة');
      setScenes(data.scenes);
      setNotice('تم إنشاء مخطط أولي تجريبي. لا يتصل هذا الإصدار بنموذج ذكاء اصطناعي ولا يولّد فيديو.');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'حدث خطأ غير متوقع.');
    } finally { setBusy(false); }
  }

  const labels: Record<string, string> = { studio: 'لوحة التحكم', projects: 'مشاريعي', editor: 'المونتاج', library: 'مكتبة الوسائط' };

  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">✦</span><div><b>AI CINEMA</b><small>STUDIO</small></div></div>
      <div className="side-label">مساحة العمل</div>
      {([['studio', '◈', 'الاستوديو'], ['projects', '▣', 'مشاريعي'], ['editor', '▤', 'المونتاج'], ['library', '▧', 'مكتبة الوسائط']] as const).map(([id, icon, label]) =>
        <button key={id} className={'nav ' + (tab === id ? 'active' : '')} onClick={() => setTab(id)}><span>{icon}</span>{label}</button>)}
      <div className="side-bottom"><i /> واجهة المرحلة الأولى<small>محركات التوليد بانتظار الربط</small></div>
    </aside>

    <section className="main">
      <header className="topbar"><div>استوديو الإنتاج <span>/</span> {labels[tab]}</div><div className="top-actions"><span className="plan">نسخة البناء الأولى</span><b className="avatar">AI</b></div></header>

      {tab === 'studio' && <>
        <section className="hero"><div className="hero-copy"><div className="eyebrow">YOUR CREATIVE FILM PARTNER</div><h1>حوّل خيالك إلى<br /><em>مشهد سينمائي.</em></h1><p>أنت المخرج. اكتب رؤيتك، ونرتبها إلى خطة مشاهد قابلة للإنتاج والمونتاج.</p><button className="primary" onClick={() => document.getElementById('director')?.scrollIntoView({ behavior: 'smooth' })}>ابدأ مشروعاً جديداً ←</button></div><div className="film-frame"><small>AI CINEMA · TAKE 01</small><strong>▶</strong><small>SCENE 01　 ·　24 FPS</small></div></section>
        <div className="section-head"><div><div className="eyebrow">DIRECTOR'S DESK</div><h2 id="director">مكتب المخرج</h2></div><span className="muted">اكتب الأمر بلغتك الطبيعية</span></div>
        <section className="director-card"><label>ما الفيلم الذي تريد صنعه؟</label><textarea maxLength={2000} value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="صف الفيلم والشخصيات والمكان والإضاءة وحركة الكاميرا…" /><div className="prompt-foot"><span>{prompt.length}/2000 حرف</span><button className="primary" disabled={busy} onClick={plan}>{busy ? 'يعمل…' : 'حلّل الفكرة وأنشئ المشاهد ✦'}</button></div></section>
        <p className="notice">● {notice}</p>
        <div className="section-head"><h2>مخطط المشاهد</h2><span className="muted">{scenes.length} مشاهد مبدئية</span></div>
        <div className="scene-list">{scenes.map((scene, index) => <div className="scene" key={index}><b className="scene-no">{String(index + 1).padStart(2, '0')}</b><div className="scene-info"><b>{scene.title}</b><small>{scene.detail}</small></div><time>{scene.time}</time><span className="scene-state">مخطط</span></div>)}</div>
      </>}

      {tab === 'editor' && <>
        <div className="page-title"><div className="eyebrow">EDITING SUITE</div><h1>غرفة المونتاج</h1><p>استعرض ملفاتك وحدد الوسائط التي تريد مراجعتها. القص والترتيب والتصدير غير متاحة بعد.</p></div>
        <div className="editor-preview">
          <div className="preview-screen">
            {!selected && <><span>PREVIEW MONITOR</span><b>لا توجد لقطة محددة</b><small>استورد ملفاً من مكتبة الوسائط</small></>}
            {selected?.kind === 'صورة' && <img className="preview-image" src={selected.url} alt={selected.name} />}
            {selected?.kind === 'فيديو' && <video className="preview-media" src={selected.url} controls playsInline />}
            {selected?.kind === 'صوت' && <div className="audio-preview"><b>{selected.name}</b><audio src={selected.url} controls /></div>}
          </div>
          <button className="primary" onClick={() => fileRef.current?.click()}>＋ استيراد وسائط</button>
          {selected && <p className="selected-name">المحدد: {selected.name}</p>}
        </div>
        <div className="timeline"><b>قائمة الوسائط — ليست خطاً زمنياً بعد</b><p>اختر عنصراً لمعاينته، أو احذفه من الجلسة.</p>
          {media.map(item => <div className="track" key={item.id}><button className="track-select" onClick={() => setSelectedId(item.id)}>{item.kind}: {item.name}</button><button className="remove-media" onClick={() => removeMedia(item.id)}>إزالة</button></div>)}
          {!media.length && <p>لا توجد وسائط مستوردة.</p>}<small>إجمالي المدة التقديرية للفيديو والصوت: {total} ثانية</small>
        </div>
      </>}

      {tab === 'library' && <>
        <div className="page-title"><div className="eyebrow">MEDIA ASSETS</div><h1>مكتبة الوسائط</h1><p>الملفات التي تختارها من جهازك تبقى محلية في جلسة المتصفح، ولا تُرفع إلى الخادم.</p></div>
        <button className="primary" onClick={() => fileRef.current?.click()}>＋ إضافة ملفات من الجهاز</button>
        <p className="notice">{notice}</p>
        <div className="media-grid">{media.map(item => <div className="media-card" key={item.id}>
          {item.kind === 'صورة' ? <img src={item.url} alt={item.name} /> : <div className="media-placeholder">{item.kind === 'فيديو' ? '▶' : '♫'}</div>}
          <b title={item.name}>{item.name}</b><small>{item.kind} · {item.duration ? item.duration + ' ث تقديرياً' : 'صورة ثابتة'}</small>
          <div className="media-actions"><button onClick={() => { setSelectedId(item.id); setTab('editor'); }}>معاينة</button><button onClick={() => removeMedia(item.id)}>إزالة</button></div>
        </div>)}{!media.length && <div className="empty">مكتبتك فارغة حالياً. أضف أول ملف من جهازك.</div>}</div>
      </>}

      {tab === 'projects' && <>
        <div className="page-title"><div className="eyebrow">YOUR WORKSPACE</div><h1>مشاريعي</h1><p>إدارة المشاريع الدائمة وحفظها على الخادم لم تُنفّذ بعد.</p></div>
        <div className="project-card"><div className="project-thumb">✦</div><div><b>{project}</b><small>مساحة عمل تجريبية — غير محفوظة على الخادم</small></div><button onClick={() => setTab('studio')}>فتح مساحة العمل ←</button></div>
        <button className="secondary" onClick={() => { setProject('مشروع جديد'); setScenes([]); setNotice('تم فتح مساحة مشروع جديدة ضمن جلسة المتصفح.'); setTab('studio'); }}>＋ إنشاء مساحة جديدة</button>
      </>}

      <footer>AI CINEMA STUDIO <span>·</span> BUILDING THE FUTURE OF FILM</footer>
    </section>
    <input ref={fileRef} type="file" accept="image/*,video/*,audio/*" multiple hidden onChange={event => importFiles(event.target.files)} />
  </main>;
}
