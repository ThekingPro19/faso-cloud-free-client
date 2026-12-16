"use client";
import { useEffect, useRef, useState } from "react";

export default function CpuWorkerPage() {
 const worker = useRef<Worker|null>(null);
 const timer = useRef<ReturnType<typeof setTimeout>|null>(null);
 const [running,setRunning] = useState(false);
 const [rate,setRate] = useState(0);
 const [status,setStatus] = useState("Prêt");
 function stop(reason = "Arrêté") {
   worker.current?.terminate(); worker.current=null;
   if(timer.current!==null) clearTimeout(timer.current);
   timer.current=null; setRunning(false); setStatus(reason);
 }
 useEffect(()=>{
   const hide=()=>{if(document.hidden) stop("Arrêt : page masquée");};
   const leave=()=>stop("Arrêt : page quittée");
   document.addEventListener("visibilitychange",hide);
   window.addEventListener("pagehide",leave);
   return ()=>{document.removeEventListener("visibilitychange",hide);window.removeEventListener("pagehide",leave);worker.current?.terminate();if(timer.current!==null)clearTimeout(timer.current);};
 },[]);
 function start(){
   if(worker.current || document.hidden) return;
   setRate(0);
   try {
     const w=new Worker("/faso-cpu-benchmark.js");
     worker.current=w;
     w.onmessage=(e)=>{if(worker.current!==w)return;if(e.data.done){stop("Test terminé");return;}if(typeof e.data.rate==="number")setRate(e.data.rate);};
     w.onerror=()=>stop("Erreur du worker");
     setRunning(true);setStatus("Test en cours");
     timer.current=setTimeout(()=>stop("Durée maximale atteinte"),30000);
     w.postMessage("start");
   } catch {stop("Worker indisponible");}
 }
 return <main className="container"><h1>FASO CPU Worker</h1><section className="card"><p>Benchmark SHA-256 local, sans minage, sans paiement et sans transmission de données. Un worker, 30 secondes maximum, pauses entre lots.</p><p>Température et batterie non surveillées par cette version web. Ne démarrez pas si le téléphone est chaud ou peu chargé. Arrêtez immédiatement en cas de chauffe.</p><p role="status">{status}</p><h2>{rate.toFixed(1)} H/s</h2><button disabled={running} onClick={start}>Démarrer le test volontaire</button><button disabled={!running} onClick={()=>stop()}>Arrêter</button></section></main>;
}
