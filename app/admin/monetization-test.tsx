'use client'
import {useState} from 'react'
import {testMonetization} from './monetization-action'
export default function MonetizationTest(){
 const [busy,setBusy]=useState(false)
 const [result,setResult]=useState<Awaited<ReturnType<typeof testMonetization>>|null>(null)
 const [failed,setFailed]=useState(false)
 async function run(){setBusy(true);setResult(null);setFailed(false);try{setResult(await testMonetization())}catch{setFailed(true)}finally{setBusy(false)}}
 return <section style={{border:'1px solid #999',borderRadius:12,padding:20,marginTop:24}}><h2>Test de monétisation</h2><p>Simulation uniquement. Des événements temporaires sont créés puis nettoyés.</p><button type="button" disabled={busy} onClick={run} style={{padding:12,border:'1px solid #999',borderRadius:8}}>{busy?'Test en cours…':'Tester la monétisation'}</button><div aria-live="polite">{failed&&<p>Test interrompu. Vérifier le nettoyage avant de relancer.</p>}{result?.error&&<p>{result.error}</p>}{result?.results?.map((r,i)=><article key={i}><h3>{r.slug}</h3><p>Signature HMAC invalide : {r.invalid_signature_rejected?'Refusée':'Non validé'}</p><p>Crédits signés et concurrence : {r.concurrent_credit_pass?'Réussi':'Non validé'}</p><p>Annulation : {r.reverse_pass?'Réussie':'Non validé'}</p><p>Annulation répétée : {r.reverse_duplicate_pass?'Neutralisée':'Non validé'}</p></article>)}{result?.cleanup!==undefined&&<p>Nettoyage : {result.cleanup?'Confirmé':'Non confirmé'}</p>}</div></section>
}
