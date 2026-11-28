/**
 * user.controller.ts — HTTP handlers for user profile routes.
 */

import { Request, Response, NextFunction } from 'express';
import { userRepository } from '../repositories/user.repository';
import { ApiError } from '../utils/ApiError';

export const userController = {
  async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userRepository.findById(req.user!.userId);
      if (!user) throw ApiError.notFound('User not found.');
      res.json({ success: true, data: user });
    } catch (err) {
      next(err);
    }
  },
};
