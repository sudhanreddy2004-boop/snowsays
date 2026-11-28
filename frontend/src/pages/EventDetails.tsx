import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';
import { eventService } from '../services/eventService';
import { bookingService } from '../services/bookingService';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils/formatters';
import type { Event } from '../types';

export default function EventDetails() {
 const {id}=useParams(); const navigate=useNavigate(); const {isAuthenticated}=useAuth();
 const [event,setEvent]=useState<Event|null>(null); const [quantity,setQuantity]=useState(1); const [error,setError]=useState(''); const [success,setSuccess]=useState('');
 useEffect(()=>{if(id)eventService.getById(id).then(setEvent).catch(()=>setError('Event not found.'))},[id]);
 const hold=async()=>{if(!isAuthenticated){navigate('/login');return}if(!id)return;setError('');setSuccess('');try{await bookingService.createHold(id,quantity);setSuccess('Seats held for 2 minutes.');navigate('/my-holds')}catch(err:unknown){setError(err instanceof Error?err.message:'Unable to hold seats.')}};
 if(!event&&!error)return <Loading />; if(!event)return <ErrorMessage message={error}/>;
 return <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12"><div className="grid lg:grid-cols-3 gap-8"><div className="lg:col-span-2 bg-white rounded-2xl border p-8"><span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{event.available} seats available</span><h1 className="mt-4 text-4xl font-bold">{event.name}</h1><p className="mt-4 text-slate-600">{event.description||'No description provided.'}</p><div className="mt-8 space-y-4 text-slate-600"><div className="flex gap-3"><Calendar className="w-5 h-5 text-blue-500"/><span>{formatDate(event.event_date)}</span></div><div className="flex gap-3"><MapPin className="w-5 h-5 text-blue-500"/><span>{event.location}</span></div><div className="flex gap-3"><Users className="w-5 h-5 text-blue-500"/><span>{event.capacity} total seats</span></div></div></div><aside className="bg-white rounded-2xl border p-6 h-fit"><h2 className="text-xl font-bold">Reserve seats</h2>{error&&<ErrorMessage message={error}/>}<label className="mt-5 block text-sm font-medium">Number of seats<input type="number" min="1" max={event.available} value={quantity} onChange={e=>setQuantity(Math.max(1,Number(e.target.value)||1))} className="mt-2 w-full rounded-xl border px-4 py-3"/></label><button disabled={event.available===0} onClick={hold} className="mt-5 w-full rounded-xl bg-blue-600 py-3 font-semibold text-white disabled:bg-slate-300">{event.available===0?'Sold out':'Hold Seats'}</button>{success&&<p className="mt-3 text-sm text-emerald-700">{success}</p>}</aside></div></div>;
}
