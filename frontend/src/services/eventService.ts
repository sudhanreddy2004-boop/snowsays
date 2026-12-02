import api from './api';
import type { ApiResponse, Event, AvailabilityData, SeatMapData } from '../types';

export interface CreateEventPayload {
  name: string;
  description?: string;
  location: string;
  event_date: string;
  capacity: number;
  category?: 'BUS' | 'CONCERT' | 'WORKSHOP' | 'SEMINAR';
  origin_city?: string;
  destination_city?: string;
  bus_type?: string;
  boarding_point?: string;
  dropping_point?: string;
  price_inr?: number;
}

export const eventService = {
  async getAll(): Promise<Event[]> {
    const res = await api.get<ApiResponse<Event[]>>('/api/events');
    return res.data.data;
  },

  async getById(id: string): Promise<Event> {
    const res = await api.get<ApiResponse<Event>>(`/api/events/${id}`);
    return res.data.data;
  },

  async getAvailability(id: string): Promise<AvailabilityData> {
    const res = await api.get<ApiResponse<AvailabilityData>>(`/api/events/${id}/availability`);
    return res.data.data;
  },

  async getSeatMap(id: string): Promise<SeatMapData> {
    const res = await api.get<ApiResponse<SeatMapData>>(`/api/events/${id}/seats`);
    return res.data.data;
  },

  async create(data: CreateEventPayload): Promise<Event> {
    const res = await api.post<ApiResponse<Event>>('/api/events', data);
    return res.data.data;
  },

  async getOrganizerEvents(): Promise<Event[]> {
    const res = await api.get<ApiResponse<Event[]>>('/api/events/organizer/my-events');
    return res.data.data;
  },
};
