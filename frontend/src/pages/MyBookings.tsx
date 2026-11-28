import { useEffect, useState } from 'react';
import Loading from '../components/common/Loading';
import { bookingService } from '../services/bookingService';
import { formatDate } from '../utils/formatters';
import type { Booking } from '../types';
export default function MyBookings() {
 const [bookings,setBookings]=useState<Booking[]>([]); const [loading,setLoading]=useState(true);
 const load=()=>bookingService.getMyBookings().then(setBookings).finally(()=>setLoading(false));
 useEffect(()=>{load()},[]);
 const cancel=async(id:string)=>{await bookingService.cancelBooking(id);load()};
 if(loading)return <Loading />;
 return <div className="max-w-5xl mx-auto px-4 py-12"><h1 className="text-4xl font-bold">My Bookings</h1><div className="mt-8 space-y-4">{bookings.map(b=><div key={b.id} className="rounded-2xl border bg-white p-6"><div className="flex flex-wrap justify-between gap-4"><div><h3 className="font-bold">{b.event_name||'Event'}</h3><p className="mt-1 text-sm text-slate-500">{b.quantity} seat(s) · {formatDate(b.created_at)}</p><p className="mt-2 text-xs text-slate-400">ID: {b.id}</p></div><div className="text-right"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${b.status==='CONFIRMED'?'bg-emerald-100 text-emerald-700':'bg-slate-100 text-slate-600'}`}>{b.status}</span>{b.status==='CONFIRMED'&&<button onClick={()=>cancel(b.id)} className="ml-3 rounded-lg border px-3 py-1 text-sm text-red-600">Cancel</button>}</div></div></div>)}</div>{!bookings.length&&<div className="mt-8 rounded-2xl border bg-white p-10 text-center text-slate-500">No bookings yet.</div>}</div>;
}
