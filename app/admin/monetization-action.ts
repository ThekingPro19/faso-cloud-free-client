'use server'
import { createClient } from '@/lib/supabase/server'
export async function testMonetization() {
 const s=await createClient()
 const {data:{user}}=await s.auth.getUser()
 const {data:aal}=await s.auth.mfa.getAuthenticatorAssuranceLevel()
 if(!user || aal?.currentLevel!=='aal2') return {error:'Session MFA AAL2 requise'}
 const {error:denied}=await s.rpc('simulation_admin_stats')
 if(denied) return {error:'Accès administrateur refusé'}
 const {data,error}=await s.functions.invoke('individual-postback-selftest',{body:{}})
 if(error || !data) return {error:'Test indisponible ou nettoyage non confirmé. Vérifier Supabase avant de relancer.'}
 return {simulation:data.simulation===true,cleanup:data.cleanup===true,results:Array.isArray(data.results)?data.results.map((r:Record<string,unknown>)=>({slug:String(r.slug??'Erreur'),invalid_signature_rejected:r.invalid_signature_rejected===true,concurrent_credit_pass:r.concurrent_credit_pass===true,reverse_pass:r.reverse_pass===true,reverse_duplicate_pass:r.reverse_duplicate_pass===true})):[]}
}
