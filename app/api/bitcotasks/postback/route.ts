export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (status: number, body: object) => Response.json(body, {status, headers: {"Cache-Control":"no-store"}});
export async function GET() {
  return reply(503, {error:"commercial_callbacks_disabled", mode:"simulation"});
}
export async function POST(req: Request) {
  const stamp = req.headers.get("x-sim-timestamp") || "";
  const sig = req.headers.get("x-sim-signature") || "";
  if (!/^\d{10}$/.test(stamp) || Math.abs(Date.now()/1000-Number(stamp))>300 || !/^[a-f0-9]{64}$/.test(sig)) return reply(401,{error:"authentication"});
  const reader=req.body?.getReader();
  if(!reader) return reply(400,{error:"body"});
  const chunks: Uint8Array[]=[]; let size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>4096){await reader.cancel();return reply(413,{error:"size"});}chunks.push(value);}
  const raw=Buffer.concat(chunks);
  try {const b=JSON.parse(raw.toString("utf8"));if(b.test_only!==true || b.account_id!=="sim-demo" || typeof b.event_id!=="string" || !/^sim-bit-[A-Za-z0-9_-]{1,64}$/.test(b.event_id) || !Number.isSafeInteger(b.net_units) || b.net_units<1 || b.net_units>1000000000000)return reply(400,{error:"simulation_only"});}catch{return reply(400,{error:"json"});}
  const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if(!key)return reply(503,{error:"configuration"});
  try {
    const upstream=await fetch("https://okzxgwnkhrdsoygtnmcc.supabase.co/functions/v1/bitcotasks-sim-postback",{method:"POST",headers:{"Content-Type":"application/json",apikey:key,Authorization:"Bearer "+key,"x-sim-timestamp":stamp,"x-sim-signature":sig},body:raw,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(10000)});
    if(!upstream.ok)return reply(upstream.status,{simulation:true,accepted:false});
    const b=await upstream.json();
    if(b.simulation!==true || b.real_payments!==false || typeof b.duplicate!=="boolean" || !Number.isSafeInteger(b.user_units) || !Number.isSafeInteger(b.platform_units))return reply(502,{error:"unexpected_simulation_response"});
    return reply(200,{simulation:true,accepted:true,real_payments:false,duplicate:b.duplicate,user_units:b.user_units,platform_units:b.platform_units});
  } catch {return reply(503,{error:"upstream_unavailable"});}
}
