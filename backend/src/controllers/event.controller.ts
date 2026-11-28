/**
 * event.controller.ts — HTTP handlers for event routes.
 */

import { Request, Response, NextFunction } from 'express';
import { eventService } from '../services/event.service';
import { CreateEventInput } from '../validators/event.validator';

export const eventController = {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, description, location, event_date, capacity } = req.body as CreateEventInput;
      const event = await eventService.create({
        organizerId: req.user!.userId,
        name,
        description,
        location,
        eventDate: event_date,
        capacity,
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

  async getOrganizerEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const events = await eventService.getOrganizerEvents(req.user!.userId);
      res.json({ success: true, data: events });
    } catch (err) {
      next(err);
    }
  },
};
