import MonetizationTest from './monetization-test'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
export const dynamic = 'force-dynamic'
export default async function AdminPage() {
 const supabase = await createClient()
 const {data:{user}} = await supabase.auth.getUser()
 if (!user) redirect('/login')
 const {data: assurance,error: assuranceError} = await supabase.auth.mfa.getAuthenticatorAssuranceLevel()
 if(assuranceError || assurance?.currentLevel !== 'aal2') redirect('/admin/mfa')
 const {data,error} = await supabase.rpc('simulation_admin_stats')
 if(error || !data) return <main style={{padding:32}}><h1>Accès indisponible</h1><p>Autorisation administrateur simulation requise.</p><a href="/dashboard">Retour</a></main>
 const items = [['Portefeuilles simulés',data.wallets],['Solde de base fictif (USDT)',(Number(data.balance_micro)/1000000).toFixed(6)],['Transactions simulées',data.transactions],['BitcoTasks — événements valides',data.bitcotasks],['ayeT-Studios — événements valides',data.ayet],['Réserve BitcoTasks (unités test)',data.bitcotasks_reserve],['Réserve ayeT (unités test)',data.ayet_reserve]]
 return <main style={{maxWidth:960,margin:'auto',padding:24}}><a href="/dashboard">← Espace client</a><h1>FASO CLOUD Free — Administration</h1><p>SIMULATION UNIQUEMENT • Lecture seule</p><p>Aucun fonds réel, aucun retrait ni puissance de minage réelle. Les réserves sont théoriques et non encaissées.</p><section style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(220px,1fr))',gap:16,marginTop:24}}>{items.map(([label,value])=><article key={String(label)} style={{border:'1px solid #999',borderRadius:12,padding:20}}><p>{label}</p><strong style={{fontSize:28}}>{String(value)}</strong></article>)}</section><MonetizationTest /></main>
}
