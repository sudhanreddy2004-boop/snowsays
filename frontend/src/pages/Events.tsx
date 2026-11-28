import { useEffect, useState } from 'react';
import EventCard from '../components/events/EventCard';
import Loading from '../components/common/Loading';
import ErrorMessage from '../components/common/ErrorMessage';
import { eventService } from '../services/eventService';
import type { Event } from '../types';

export default function Events() {
  const [events,setEvents]=useState<Event[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{eventService.getAll().then(setEvents).catch(()=>setError('Could not load events.')).finally(()=>setLoading(false))},[]);
  if(loading)return <Loading />;
  return <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"><h1 className="text-4xl font-bold">Browse events</h1><p className="mt-2 text-slate-500">Live availability is updated from the server.</p>{error&&<ErrorMessage message={error}/>}<div className="mt-8 grid md:grid-cols-2 lg:grid-cols-3 gap-6">{events.map(event=><EventCard key={event.id} event={event}/>)}</div>{!events.length&&!error&&<div className="mt-8 rounded-2xl border bg-white p-10 text-center text-slate-500">No events have been published.</div>}</div>;
}
