'use client'
import {useState} from 'react'
import {createClient} from '../../lib/supabase/client'
export default function Finance(){
 const [s]=useState(()=>createClient())
 const [factor,setFactor]=useState('')
 const [qr,setQr]=useState('')
 const [code,setCode]=useState('')
 const [txid,setTxid]=useState('')
 const [msg,setMsg]=useState('')
 const [result,setResult]=useState('')
 const [busy,setBusy]=useState(false)
 async function run(fn:()=>Promise<void>){setBusy(true);setMsg('');try{const {data,error}=await s.auth.getUser();if(error||!data.user)throw Error('Connectez-vous d’abord à votre compte.');await fn()}catch(e){setMsg(e instanceof Error?e.message:'Erreur de consultation')}finally{setBusy(false)}}
 async function setup(){const {data,error}=await s.auth.mfa.listFactors();if(error)throw error;const existing=data.totp.find(f=>f.status==='verified');if(existing){setFactor(existing.id);setQr('');setMsg('Saisissez le code de votre application.');return}const {data:d,error:e}=await s.auth.mfa.enroll({factorType:'totp',friendlyName:'FASO Finance'});if(e)throw e;setFactor(d.id);setQr(d.totp.qr_code);setMsg('Scannez le QR code avec votre application.')}
 async function verify(){if(!factor||!/^\d{6}$/.test(code))throw Error('Code à six chiffres requis.');const {error}=await s.auth.mfa.challengeAndVerify({factorId:factor,code});if(error)throw error;setQr('');setCode('');setMsg('MFA confirmé. Les droits financiers sont vérifiés par le serveur.')}
 async function lookup(){setResult('');if(!/^[a-fA-F0-9]{64}$/.test(txid))throw Error('TXID invalide.');const {data,error}=await s.functions.invoke('tron-finance-readonly',{body:{txid}});if(error)throw Error('Consultation refusée ou indisponible. Vérifiez votre session MFA et vos droits.');setResult(JSON.stringify(data,null,2))}
 return <main className="mx-auto max-w-2xl p-6 space-y-5"><h1 className="text-2xl font-bold">FASO CLOUD Free — Finance</h1><p>Paiements réels verrouillés. Consultation uniquement, aucun crédit automatique.</p><a href="/login">Connexion au compte</a><section className="border rounded-xl p-4 space-y-3"><h2 className="font-bold">Authentification TOTP</h2><button disabled={busy} onClick={()=>run(setup)} className="border rounded p-2">Configurer ou utiliser MFA</button>{qr&&<img src={qr} alt="QR code MFA confidentiel" width={200} height={200}/>}<input aria-label="Code MFA" className="border rounded p-2 w-full" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value)}/><button disabled={busy||!factor} onClick={()=>run(verify)} className="border rounded p-2">Confirmer le code</button></section><section className="border rounded-xl p-4 space-y-3"><h2 className="font-bold">Consultation USDT TRC20 — OKX / Binance</h2><input aria-label="TXID" className="border rounded p-2 w-full" value={txid} maxLength={64} onChange={e=>setTxid(e.target.value.trim())}/><button disabled={busy} onClick={()=>run(lookup)} className="border rounded p-2">Consulter TXID</button><p>Les événements retournés ne constituent pas une validation de paiement.</p>{result&&<pre className="overflow-auto whitespace-pre-wrap break-all">{result}</pre>}</section><p role="status">{msg}</p></main>
}
