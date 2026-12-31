import { NextResponse } from 'next/server';
type Scene={id:string;title:string;description:string;duration:number;shot:string;camera:string;mood:string};
export async function POST(request:Request){
try{
const body=await request.json();const prompt=typeof body.prompt==='string'?body.prompt.trim().slice(0,4000):'';const title=typeof body.title==='string'?body.title.slice(0,90):'Untitled film';
if(!prompt)return NextResponse.json({error:'اكتب فكرة الفيلم أولاً.'},{status:400});
const key=process.env.OPENAI_API_KEY;
if(!key)return NextResponse.json({error:'مكتب المخرج جاهز، لكن نموذج الذكاء الاصطناعي غير مربوط بعد. أضف OPENAI_API_KEY في إعدادات Environment Variables على Vercel ثم أعد النشر. لن ننشئ مخططاً وهمياً.'},{status:503});
const base=(process.env.OPENAI_BASE_URL||'https://api.openai.com/v1').replace(/\/$/,'');const model=process.env.OPENAI_MODEL||'gpt-4.1-mini';
const response=await fetch(base+'/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model,temperature:0.7,response_format:{type:'json_object'},messages:[
{role:'system',content:'أنت مخرج سينمائي وكاتب سيناريو ومدير تصوير. أنشئ مخططاً من 4 إلى 8 مشاهد. أجب JSON فقط بالشكل {"scenes":[{"title":"...","description":"...","duration":6,"shot":"...","camera":"...","mood":"..."}]}. اكتب بالعربية. اجعل التفاصيل قابلة للتنفيذ ومتسقة بصرياً وسردياً. مدة المشهد 3 إلى 15 ثانية.'},
{role:'user',content:'عنوان الفيلم: '+title+'\nنسبة الأبعاد: '+String(body.aspect||'16:9')+'\nالدقة: '+String(body.quality||'1080p')+'\nالرؤية: '+prompt}] }),signal:AbortSignal.timeout(55000)});
const data=await response.json();if(!response.ok)return NextResponse.json({error:data?.error?.message||'تعذر الاتصال بمزود النموذج.'},{status:502});
const content=data?.choices?.[0]?.message?.content;if(typeof content!=='string')return NextResponse.json({error:'لم يرجع النموذج مخططاً صالحاً.'},{status:502});
const parsed=JSON.parse(content);if(!Array.isArray(parsed.scenes)||!parsed.scenes.length)return NextResponse.json({error:'صيغة المشاهد غير صالحة.'},{status:502});
const scenes:Scene[]=parsed.scenes.slice(0,8).map((s:Record<string,unknown>,i:number)=>({id:'ai-'+Date.now()+'-'+i,title:String(s.title||'مشهد '+(i+1)).slice(0,100),description:String(s.description||'').slice(0,700),duration:Math.min(15,Math.max(3,Number(s.duration)||6)),shot:String(s.shot||'لقطة متوسطة').slice(0,80),camera:String(s.camera||'حركة ثابتة').slice(0,100),mood:String(s.mood||'سينمائي').slice(0,80)}));
return NextResponse.json({scenes,model,mode:'ai'});
}catch(error){return NextResponse.json({error:error instanceof Error&&error.name==='TimeoutError'?'انتهت مهلة الاتصال بالنموذج.':'تعذر معالجة الطلب. تحقق من إعدادات المزود.'},{status:500})}
}