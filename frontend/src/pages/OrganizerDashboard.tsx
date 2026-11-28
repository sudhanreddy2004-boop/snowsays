import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { eventService } from '../services/eventService';
import type { Event } from '../types';
export default function OrganizerDashboard() {
 const [events,setEvents]=useState<Event[]>([]);
 useEffect(()=>{eventService.getOrganizerEvents().then(setEvents)},[]);
 return <div className="max-w-7xl mx-auto px-4 py-12"><div className="flex justify-between items-center"><div><h1 className="text-4xl font-bold">Organizer Dashboard</h1><p className="mt-2 text-slate-500">Manage events and monitor inventory.</p></div><Link to="/create-event" className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white flex gap-2"><PlusCircle className="w-5 h-5"/>Create Event</Link></div><div className="mt-8 grid sm:grid-cols-3 gap-5"><div className="bg-white border rounded-2xl p-6"><p className="text-sm text-slate-500">Total events</p><p className="mt-2 text-3xl font-bold">{events.length}</p></div><div className="bg-white border rounded-2xl p-6"><p className="text-sm text-slate-500">Total seats</p><p className="mt-2 text-3xl font-bold">{events.reduce((n,e)=>n+e.capacity,0)}</p></div><div className="bg-white border rounded-2xl p-6"><p className="text-sm text-slate-500">Remaining seats</p><p className="mt-2 text-3xl font-bold">{events.reduce((n,e)=>n+e.available,0)}</p></div></div><div className="mt-8 grid md:grid-cols-2 gap-5">{events.map(e=><div key={e.id} className="bg-white border rounded-2xl p-6"><h3 className="font-bold">{e.name}</h3><p className="mt-2 text-sm text-slate-500">{e.location}</p><p className="mt-4 text-sm"><span className="font-semibold">{e.available}</span> available / {e.capacity} total</p></div>)}</div></div>;
}
