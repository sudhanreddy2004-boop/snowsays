/**
 * event.controller.ts — HTTP handlers for event / bus route endpoints.
 */

import { Request, Response, NextFunction } from 'express';
import { eventService } from '../services/event.service';
import { CreateEventInput } from '../validators/event.validator';
import { verifyToken } from '../utils/jwt';

function extractOptionalUserId(req: Request): string | undefined {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return undefined;
  try {
    return verifyToken(auth.slice(7)).userId;
  } catch {
    return undefined;
  }
}

export const eventController = {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        name,
        description,
        location,
        event_date,
        capacity,
        category,
        origin_city,
        destination_city,
        bus_type,
        boarding_point,
        dropping_point,
        price_inr,
      } = req.body as CreateEventInput;

      const event = await eventService.create({
        organizerId: req.user!.userId,
        name,
        description,
        location,
        eventDate: event_date,
        capacity,
        category,
        originCity: origin_city,
        destinationCity: destination_city,
        busType: bus_type,
        boardingPoint: boarding_point,
        droppingPoint: dropping_point,
        priceInr: price_inr,
      });
      res.status(201).json({ success: true, data: event });
    } catch (err) {
      next(err);
    }
  },

  async listAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const events = await eventService.listAll();
      res.json({ success: true, data: events });
    } catch (err) {
      next(err);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const event = await eventService.getById(req.params.id);
      res.json({ success: true, data: event });
    } catch (err) {
      next(err);
    }
  },

  async getAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const availability = await eventService.getAvailability(req.params.id);
      res.json({ success: true, data: availability });
    } catch (err) {
      next(err);
    }
  },

  async getSeats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = extractOptionalUserId(req);
      const seatMap = await eventService.getSeatMap(req.params.id, userId);
      res.json({ success: true, data: seatMap });
    } catch (err) {
      next(err);
    }
  },

  async getOrganizerEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const events = await eventService.getOrganizerEvents(req.user!.userId);
      res.json({ success: true, data: events });
    } catch (err) {
      next(err);
    }
  },
};
