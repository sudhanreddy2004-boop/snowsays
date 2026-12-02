/**
 * EventForm.tsx — Form for Fleet Operators / Organizers to publish a Bus Route (or Event).
 */

import { useState } from 'react';
import type { FormEvent } from 'react';
import { CalendarDays, MapPin, Users, FileText, Tag, Bus } from 'lucide-react';
import ErrorMessage from '../common/ErrorMessage';

export interface EventFormData {
  name: string;
  description: string;
  location: string;
  event_date: string;
  capacity: number;
  category: 'BUS' | 'CONCERT' | 'WORKSHOP' | 'SEMINAR';
  origin_city: string;
  destination_city: string;
  bus_type: string;
  boarding_point: string;
  dropping_point: string;
  price_inr: number;
}

interface EventFormProps {
  onSubmit: (data: EventFormData) => Promise<void>;
  initialValues?: Partial<EventFormData>;
  submitLabel?: string;
}

export default function EventForm({
  onSubmit,
  initialValues = {},
  submitLabel = 'Publish Bus Route',
}: EventFormProps) {
  const [name, setName] = useState(initialValues.name ?? '');
  const [originCity, setOriginCity] = useState(initialValues.origin_city ?? '');
  const [destinationCity, setDestinationCity] = useState(initialValues.destination_city ?? '');
  const [busType, setBusType] = useState(initialValues.bus_type ?? 'Volvo AC Multi-Axle (2+2)');
  const [boardingPoint, setBoardingPoint] = useState(initialValues.boarding_point ?? '');
  const [droppingPoint, setDroppingPoint] = useState(initialValues.dropping_point ?? '');
  const [priceInr, setPriceInr] = useState(initialValues.price_inr ?? 499);
  const [description, setDescription] = useState(initialValues.description ?? '');
  const [eventDate, setEventDate] = useState(initialValues.event_date ?? '');
  const [capacity, setCapacity] = useState(initialValues.capacity ?? 40);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (new Date(eventDate) <= new Date()) {
      setError('Departure date must be in the future.');
      return;
    }
    if (capacity < 1) {
      setError('Capacity must be at least 1 seat.');
      return;
    }

    const computedLocation =
      originCity.trim() && destinationCity.trim()
        ? `${originCity.trim()} → ${destinationCity.trim()}`
        : boardingPoint.trim() || 'City Terminal';

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        location: computedLocation,
        event_date: new Date(eventDate).toISOString(),
        capacity,
        category: 'BUS',
        origin_city: originCity.trim(),
        destination_city: destinationCity.trim(),
        bus_type: busType.trim(),
        boarding_point: boardingPoint.trim() || originCity.trim(),
        dropping_point: droppingPoint.trim() || destinationCity.trim(),
        price_inr: priceInr,
      });
    } catch (err: unknown) {
      if (err && typeof err === 'object' && 'response' in err) {
        const axErr = err as { response?: { data?: { error?: string } } };
        setError(axErr.response?.data?.error ?? 'Failed to publish bus route.');
      } else {
        setError('Failed to publish bus route.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <ErrorMessage message={error} />}

      {/* Service / Coach Name */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          <span className="flex items-center gap-1.5">
            <Tag className="w-4 h-4 text-blue-500" />
            Bus Service Name <span className="text-red-500">*</span>
          </span>
        </label>
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Garuda Express: Bangalore → Hyderabad"
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
        />
      </div>

      {/* Origin + Destination */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-500" />
              From City <span className="text-red-500">*</span>
            </span>
          </label>
          <input
            type="text"
            required
            value={originCity}
            onChange={(e) => setOriginCity(e.target.value)}
            placeholder="e.g. Bangalore"
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-blue-500" />
              To City <span className="text-red-500">*</span>
            </span>
          </label>
          <input
            type="text"
            required
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Hyderabad"
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>
      </div>

      {/* Boarding + Dropping */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Boarding Point
          </label>
          <input
            type="text"
            value={boardingPoint}
            onChange={(e) => setBoardingPoint(e.target.value)}
            placeholder="e.g. Majestic Terminal, Bay 4"
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Dropping Point
          </label>
          <input
            type="text"
            value={droppingPoint}
            onChange={(e) => setDroppingPoint(e.target.value)}
            placeholder="e.g. MGBS Main Stand"
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>
      </div>

      {/* Coach Type + Fare */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5">
              <Bus className="w-4 h-4 text-blue-500" />
              Coach Type
            </span>
          </label>
          <input
            type="text"
            value={busType}
            onChange={(e) => setBusType(e.target.value)}
            placeholder="e.g. Volvo AC Multi-Axle (2+2)"
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            Fare per Seat (₹) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            required
            min={0}
            value={priceInr}
            onChange={(e) => setPriceInr(Math.max(0, parseInt(e.target.value) || 0))}
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>
      </div>

      {/* Date + Capacity */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-blue-500" />
              Departure Date &amp; Time <span className="text-red-500">*</span>
            </span>
          </label>
          <input
            type="datetime-local"
            required
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">
            <span className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-blue-500" />
              Coach Seat Capacity <span className="text-red-500">*</span>
            </span>
          </label>
          <input
            type="number"
            required
            min={1}
            max={120}
            value={capacity}
            onChange={(e) => setCapacity(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
          <span className="flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-blue-500" />
            Amenities &amp; Notes
          </span>
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="WiFi, charging ports, water bottle, GPS tracking..."
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition resize-none"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full btn-primary py-3.5 text-sm"
      >
        {submitting ? 'Publishing Bus Route…' : submitLabel}
      </button>
    </form>
  );
}
