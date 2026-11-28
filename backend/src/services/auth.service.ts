/**
 * auth.service.ts — Business logic for user registration and login.
 */

import { userRepository } from '../repositories/user.repository';
import { hashPassword, verifyPassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';

export const authService = {
  /**
   * Registers a new user.
   * - Checks that the email is not already taken.
   * - Hashes the password before storing.
   * - Public registration always creates USER role (never ORGANIZER).
   * - Returns a JWT so the user is immediately logged in after registration.
   */
  async register(data: { name: string; email: string; password: string }) {
    // Check for existing user.
    const existing = await userRepository.findByEmail(data.email);
    if (existing) {
      throw ApiError.conflict('An account with this email address already exists.');
    }

    // Hash the password — we NEVER store plain text.
    const passwordHash = await hashPassword(data.password);

    const user = await userRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: 'USER', // Public registration is always USER role.
    });

    // Create a JWT for the new user.
    const token = signToken({ userId: user.id, role: user.role });

    return { user, token };
  },

  /**
   * Logs in a user.
   * - Finds the user by email.
   * - Verifies the password against the stored hash.
   * - Returns a JWT on success.
   */
  async login(data: { email: string; password: string }) {
    // Find the user including their password hash.
    const user = await userRepository.findByEmail(data.email);
    if (!user) {
      // Use a generic message to avoid leaking which emails are registered.
      throw ApiError.unauthorized('Invalid email or password.');
    }

    const passwordMatches = await verifyPassword(data.password, user.password_hash);
    if (!passwordMatches) {
      throw ApiError.unauthorized('Invalid email or password.');
    }

    const token = signToken({ userId: user.id, role: user.role });

    // Return safe user (without password_hash).
    const { password_hash, ...safeUser } = user;
    void password_hash; // discard

    return { user: safeUser, token };
  },

  /**
   * Returns the authenticated user's profile.
   */
  async getMe(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found.');
    }
    return user;
  },
};
