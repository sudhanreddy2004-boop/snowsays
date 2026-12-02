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
  category?: 'BUS' | 'CONCERT' | 'WORKSHOP' | 'SEMINAR' | string;
  origin_city?: string | null;
  destination_city?: string | null;
  bus_type?: string | null;
  boarding_point?: string | null;
  dropping_point?: string | null;
  price_inr?: number;
  created_at: string;
  updated_at: string;
  // Availability fields (added by the API)
  available: number;
  active_holds: number;
  confirmed_bookings: number;
}

export type SeatStatus = 'AVAILABLE' | 'HELD' | 'MINE' | 'BOOKED';

export interface SeatMapItem {
  label: string;
  row: number;
  column: 'A' | 'B' | 'C' | 'D';
  position: 'WINDOW' | 'AISLE';
  status: SeatStatus;
}

export interface SeatMapData {
  event_id: string;
  capacity: number;
  category: string;
  price_inr: number;
  active_holds: number;
  confirmed_bookings: number;
  available: number;
  booked_seats: string[];
  held_seats: string[];
  my_held_seats: string[];
  seats: SeatMapItem[];
}

export interface Hold {
  id: string;
  user_id: string;
  event_id: string;
  quantity: number;
  seat_numbers?: string[] | null;
  status: 'ACTIVE' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED';
  expires_at: string;
  created_at: string;
  updated_at: string;
  // Joined fields from the API
  event_name?: string;
  event_date?: string;
  location?: string;
  origin_city?: string | null;
  destination_city?: string | null;
  bus_type?: string | null;
  boarding_point?: string | null;
  dropping_point?: string | null;
  price_inr?: number;
  category?: string;
}

export interface Booking {
  id: string;
  user_id: string;
  event_id: string;
  hold_id: string;
  quantity: number;
  seat_numbers?: string[] | null;
  status: 'CONFIRMED' | 'CANCELLED';
  created_at: string;
  updated_at: string;
  // Joined fields from the API
  event_name?: string;
  event_date?: string;
  location?: string;
  origin_city?: string | null;
  destination_city?: string | null;
  bus_type?: string | null;
  boarding_point?: string | null;
  dropping_point?: string | null;
  price_inr?: number;
  category?: string;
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
