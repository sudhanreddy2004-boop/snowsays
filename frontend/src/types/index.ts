// types/index.ts — Shared TypeScript type definitions for the frontend.
// These mirror the backend API response shapes.

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ORGANIZER';
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  organizer_id: string;
  name: string;
  description: string | null;
  location: string;
  event_date: string;
  capacity: number;
  created_at: string;
  updated_at: string;
  // Availability fields (added by the API)
  available: number;
  active_holds: number;
  confirmed_bookings: number;
}

export interface Hold {
  id: string;
  user_id: string;
  event_id: string;
  quantity: number;
  status: 'ACTIVE' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED';
  expires_at: string;
  created_at: string;
  updated_at: string;
  // Joined fields from the API
  event_name?: string;
  event_date?: string;
  location?: string;
}

export interface Booking {
  id: string;
  user_id: string;
  event_id: string;
  hold_id: string;
  quantity: number;
  status: 'CONFIRMED' | 'CANCELLED';
  created_at: string;
  updated_at: string;
  // Joined fields from the API
  event_name?: string;
  event_date?: string;
  location?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export interface AuthData {
  user: User;
  token: string;
}

export interface AvailabilityData {
  capacity: number;
  active_holds: number;
  confirmed_bookings: number;
  available: number;
}
