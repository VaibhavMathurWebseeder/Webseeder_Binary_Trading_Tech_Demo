"use client";
import { useState, type FormEvent } from "react";
import SimulationChart from "./SimulationChart";
import { CONTROL_URL, useSimulation } from "./useSimulation";
const money = (n:number) => n.toLocaleString("en-US",{style:"currency",currency:"USD"});
const panel = "rounded-xl border border-slate-700 bg-[#192230] p-5";
const field = "w-full rounded-lg border border-slate-600 bg-[#101722] px-3 py-2 text-white";
export default function SimulationDashboard({admin=false}: {admin?:boolean}) {
  const {snapshot,online} = useSimulation();
  const [key,setKey]=useState("");
  const [target,setTarget]=useState("4000");
  const [mode,setMode]=useState<"instant"|"gradual">("gradual");
  const [duration,setDuration]=useState("30");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function command(action:"target"|"cancel"|"reset"){
    if (busy||!online||!key.trim()) return;
    setBusy(true);setMessage("");
    try{
      const response=await fetch(CONTROL_URL,{
        method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key.trim()},
        body:JSON.stringify(action==="target"?{action,target:Number(target),mode,duration:Number(duration)}:{action}),
        signal:AbortSignal.timeout(5000)
      });
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||"Command failed.");
      setMessage("Command accepted by simulation server.");
    }catch(e){setMessage(e instanceof Error?e.message:"Command failed.");}
    finally{setBusy(false);}
  }
  function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();void command("target");}
  const disabled=busy||!online||!key.trim();
  return <main className="min-h-dvh bg-[#101722] px-4 py-6 text-white sm:px-8">
    <div className="mx-auto max-w-7xl space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 pb-5">
        <div><p className="text-xs font-semibold tracking-widest text-emerald-400">VIRTUAL MARKET LAB</p><h1 className="mt-2 text-3xl font-bold">{admin?"Admin price control":"Simulation viewer"}</h1></div>
        <div className="flex items-center gap-4 text-sm"><span className={online?"text-emerald-400":"text-amber-400"}>{online?"● Connected":"● Offline / reconnecting"}</span>{admin?<a className="text-sky-300 underline" target="_blank" rel="noopener noreferrer" href="/sandbox">Open viewer ↗</a>:null}</div>
      </header>
      <div className="rounded-lg border border-amber-700 bg-amber-950/40 p-3 text-sm text-amber-200"><strong>SIMULATION ONLY</strong> · Synthetic DEMO-XAU-USD prices · No actual market feed or trade settlement.</div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Current price",snapshot?money(snapshot.price):"—"],
          ["Status",!online?"Disconnected":snapshot?.transition?"Moving":"Holding"],
          ["Target",snapshot?.transition?money(snapshot.transition.to):"—"],
          ["Time remaining",snapshot?.transition?Math.ceil(snapshot.transition.remainingMs/1000)+"s":"—"]
        ].map(([label,value])=><section key={label} className={panel}><p className="text-sm text-slate-400">{label}</p><p className="mt-2 text-xl font-bold tabular-nums text-emerald-400 sm:text-2xl">{value}</p></section>)}
      </div>
      <div className={admin?"grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]":"grid gap-4"}>
        <section className={panel+" min-w-0"}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="text-lg font-semibold">Synthetic market · DEMO-XAU-USD</h2><span className="rounded bg-slate-800 px-2 py-1 text-xs text-slate-300">5-second OHLC</span></div>
          <SimulationChart snapshot={snapshot}/>
          {!online&&<p className="mt-2 text-sm text-amber-300">Showing last available data. Start the simulation server on port 8091.</p>}
        </section>
        {admin&&<section className={panel}>
          <h2 className="mb-4 text-lg font-semibold">Market control</h2>
          <form onSubmit={submit} className="space-y-4">
            <label className="block space-y-1 text-sm">Admin key<input className={field} type="password" value={key} onChange={e=>setKey(e.target.value)} placeholder="From server terminal" autoComplete="off" required/></label>
            <label className="block space-y-1 text-sm">Target price (USD)<input className={field} type="number" min=".01" max="1000000" step=".01" required value={target} onChange={e=>setTarget(e.target.value)}/></label>
            <fieldset><legend className="mb-2 text-sm">Transition mode</legend><div className="grid grid-cols-2 gap-2">{(["instant","gradual"] as const).map(v=><label className={"rounded-lg border p-3 text-sm capitalize "+(mode===v?"border-emerald-500 bg-emerald-950/50":"border-slate-600")} key={v}><input className="mr-2 accent-emerald-400" type="radio" name="mode" checked={mode===v} onChange={()=>setMode(v)}/>{v}</label>)}</div></fieldset>
            {mode==="gradual"&&<label className="block space-y-1 text-sm">Duration (seconds)<input className={field} type="number" min="1" max="300" step="1" required value={duration} onChange={e=>setDuration(e.target.value)}/></label>}
            <button type="submit" disabled={disabled} className="w-full rounded-lg bg-emerald-400 px-3 py-3 font-semibold text-slate-950 disabled:opacity-40">Apply simulated price</button>
            <div className="grid grid-cols-2 gap-2"><button type="button" disabled={disabled} onClick={()=>void command("cancel")} className="rounded-lg border border-slate-600 p-2 text-sm disabled:opacity-40">Stop transition</button><button type="button" disabled={disabled} onClick={()=>{if(window.confirm("Reset synthetic prices and history?"))void command("reset");}} className="rounded-lg border border-slate-600 p-2 text-sm disabled:opacity-40">Reset sandbox</button></div>
            <p role="status" className="min-h-5 wrap-break-word text-sm text-slate-300">{message}</p>
          </form>
        </section>}
      </div>
      {admin&&<section className={panel}><h2 className="mb-3 text-lg font-semibold">Recent simulation commands</h2>{snapshot?.audit.length?snapshot.audit.map((item,i)=><div className="grid gap-1 border-t border-slate-700 py-3 text-sm sm:grid-cols-[110px_1fr_100px]" key={item.time+"-"+i}><span className="font-semibold">{item.action}</span><span className="text-slate-300">{item.detail}</span><span className="text-slate-400">{new Date(item.time).toLocaleTimeString()}</span></div>):<p className="text-sm text-slate-400">No commands yet.</p>}</section>}
    </div>
  </main>;
}
