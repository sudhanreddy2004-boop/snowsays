import { Router } from 'express';
import { eventController } from '../controllers/event.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { validate } from '../middleware/validation.middleware';
import { createEventSchema } from '../validators/event.validator';

const router = Router();

// Public routes — anyone can browse trips / events and seat maps.
router.get('/',                  eventController.listAll);
router.get('/:id',               eventController.getById);
router.get('/:id/availability',  eventController.getAvailability);
router.get('/:id/seats',         eventController.getSeats);

// Protected organizer route — only ORGANIZER role can create trips / events.
router.post(
  '/',
  authenticate,
  requireRole('ORGANIZER'),
  validate(createEventSchema),
  eventController.create
);

// Organizer's own trips / events (authenticated).
router.get(
  '/organizer/my-events',
  authenticate,
  requireRole('ORGANIZER'),
  eventController.getOrganizerEvents
);

export default router;
