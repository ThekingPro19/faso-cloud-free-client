'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
export default function MfaPage(){
 const [code,setCode]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false)
 async function verify(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault(); if(busy)return; setBusy(true);setMessage('')
 try{const s=createClient();const {data,error}=await s.auth.mfa.listFactors();if(error)throw error;
 const factor=data.totp.find(f=>f.status==='verified');if(!factor){setMessage('Aucun facteur TOTP vérifié. Contactez le support.');return}
 const result=await s.auth.mfa.challengeAndVerify({factorId:factor.id,code});if(result.error)throw result.error;
 window.location.assign('/admin')
 }catch{setMessage('Vérification impossible. Vérifiez le code et votre session.')}finally{setBusy(false);setCode('')}
 }
 return <main style={{maxWidth:480,margin:'auto',padding:24}}><h1>Vérification Google Authenticator</h1><p>Saisissez le code à six chiffres de votre facteur déjà enregistré.</p><form onSubmit={verify}><label htmlFor="code">Code MFA</label><input id="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e=>setCode(e.target.value.replace(/[^0-9]/g,''))} style={{display:'block',border:'1px solid',padding:12}}/><button disabled={busy||code.length!==6} type="submit">{busy?'Vérification…':'Vérifier'}</button></form><p role="status">{message}</p><a href="/dashboard">Retour</a></main>
}
