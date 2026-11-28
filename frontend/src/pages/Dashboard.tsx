import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventService } from '../services/eventService';
import { bookingService } from '../services/bookingService';
import type { Booking, Event, Hold } from '../types';
export default function Dashboard() {
 const [events,setEvents]=useState<Event[]>([]); const [holds,setHolds]=useState<Hold[]>([]); const [bookings,setBookings]=useState<Booking[]>([]);
 useEffect(()=>{eventService.getAll().then(setEvents);bookingService.getMyHolds().then(setHolds);bookingService.getMyBookings().then(setBookings)},[]);
 return <div className="max-w-7xl mx-auto px-4 py-12"><h1 className="text-4xl font-bold">Dashboard</h1><div className="mt-8 grid sm:grid-cols-3 gap-5"><div className="bg-white border rounded-2xl p-6"><p className="text-sm text-slate-500">Total events</p><p className="mt-2 text-3xl font-bold">{events.length}</p></div><div className="bg-white border rounded-2xl p-6"><p className="text-sm text-slate-500">Active holds</p><p className="mt-2 text-3xl font-bold">{holds.filter(h=>h.status==='ACTIVE').length}</p></div><div className="bg-white border rounded-2xl p-6"><p className="text-sm text-slate-500">Confirmed bookings</p><p className="mt-2 text-3xl font-bold">{bookings.filter(b=>b.status==='CONFIRMED').length}</p></div></div><div className="mt-8 flex gap-4"><Link to="/events" className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white">Browse Events</Link><Link to="/my-bookings" className="rounded-xl border bg-white px-5 py-3 font-semibold">My Bookings</Link></div></div>;
}
