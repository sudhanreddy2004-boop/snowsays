import { useEffect, useState } from 'react';
import { bookingService } from '../services/bookingService';
import { useCountdown } from '../hooks/useCountdown';
import Loading from '../components/common/Loading';
import type { Hold } from '../types';

function HoldRow({hold,onChanged}:{hold:Hold;onChanged:()=>void}) {
 const {formatted,isExpired}=useCountdown(hold.expires_at);
 const cancel=async()=>{await bookingService.cancelHold(hold.id);onChanged()};
 const confirm=async()=>{const key=crypto.randomUUID();await bookingService.confirmBooking(hold.id,key);onChanged()};
 return <div className="rounded-2xl border bg-white p-6"><div className="flex flex-wrap justify-between gap-4"><div><h3 className="font-bold">{hold.event_name||'Event'}</h3><p className="text-sm text-slate-500">{hold.quantity} seat(s)</p></div><div className="text-right"><p className="text-sm text-slate-500">Time remaining</p><p className={`text-xl font-bold ${isExpired?'text-red-600':'text-blue-600'}`}>{formatted}</p></div></div><div className="mt-5 flex gap-3"><button disabled={isExpired} onClick={confirm} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:bg-slate-300">Confirm Booking</button><button onClick={cancel} className="rounded-xl border px-4 py-2 text-sm font-semibold text-slate-600">Cancel Hold</button></div></div>;
}

export default function MyHolds() {
 const [holds,setHolds]=useState<Hold[]>([]); const [loading,setLoading]=useState(true);
 const load=()=>bookingService.getMyHolds().then(setHolds).finally(()=>setLoading(false));
 useEffect(()=>{load()},[]);
 if(loading)return <Loading />;
 const active=holds.filter(h=>h.status==='ACTIVE');
 return <div className="max-w-5xl mx-auto px-4 py-12"><h1 className="text-4xl font-bold">My Holds</h1><div className="mt-8 space-y-4">{active.map(h=><HoldRow key={h.id} hold={h} onChanged={load}/>)}</div>{!active.length&&<div className="mt-8 rounded-2xl border bg-white p-10 text-center text-slate-500">You have no active holds.</div>}</div>;
}
