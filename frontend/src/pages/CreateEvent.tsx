/**
 * CreateEvent.tsx — Form page for fleet operators / organizers to schedule a new bus trip.
 */

import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import EventForm from '../components/events/EventForm';
import type { EventFormData } from '../components/events/EventForm';
import { eventService } from '../services/eventService';

export default function CreateEvent() {
  const navigate = useNavigate();

  const handleSubmit = async (data: EventFormData) => {
    await eventService.create(data);
    navigate('/organizer');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-slate-500 hover:text-blue-600 text-sm mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="bg-white border border-slate-100 rounded-2xl p-8 shadow-sm">
        <h1 className="text-3xl font-black text-slate-800">Schedule New Bus Trip</h1>
        <p className="mt-2 text-slate-500 text-sm">
          Enter route, coach type, fare, and seat capacity. The 2+2 interactive seat map is generated automatically.
        </p>

        <div className="mt-8">
          <EventForm onSubmit={handleSubmit} submitLabel="Publish Bus Route" />
        </div>
      </div>
    </div>
  );
}
