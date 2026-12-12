import { redirect } from 'next/navigation'
import { ClientDashboard } from '@/components/client-dashboard'
import { createClient } from '@/lib/supabase/server'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const {data: wallet,error} = await supabase.rpc('client_sim_wallet')
  return <><section style={{padding:24}}><h2>Portefeuille simulé / Simulated wallet</h2>{error || !wallet ? <p>Service indisponible / Service unavailable</p> : <><p>{wallet.linked ? 'Compte lié / Linked account' : 'Compte non lié / Account not linked'}</p><p>Solde fictif / Test balance : {(Number(wallet.balance_micro)/1000000).toFixed(6)} USDT</p><p>Réserve théorique / Test reserve : {String(wallet.reserve_units)} unités test</p><h3>Récompenses / Rewards</h3>{wallet.history.map((r:{partner:string,event_id:string,credit:number,reversed:boolean})=><p key={r.partner+r.event_id}>{r.partner} — {r.reversed?'Annulé / Reversed':(Number(r.credit)/1000000).toFixed(6)+' USDT test'}</p>)}<p>Aucun retrait réel / No real withdrawals</p></>}</section><ClientDashboard email={user.email ?? ''} fullName={typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : ''} verified={Boolean(user.email_confirmed_at)} createdAt={user.created_at} /></>
}
