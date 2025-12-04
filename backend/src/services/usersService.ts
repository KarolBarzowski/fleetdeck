import { LRUCache } from 'lru-cache';
import { IUser, User } from '../models/User';
import { Types } from 'mongoose';

const userCache = new LRUCache<string, IUser>({
  max: 100,
  ttl: 1000 * 60 * 60,
});

const getUserById = async (userId: string) => {
  if (userCache.has(userId)) {
    return userCache.get(userId);
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  userCache.set(userId, user);
  return user;
};

const selectTenant = async (userId: string, tenantId: string | Types.ObjectId | null) => {
  try {
    const updatedUser = await User.findByIdAndUpdate(userId, { $set: { tenantId } }, { new: true });

    if (!updatedUser) {
      throw new Error('User not found or update failed');
    }

    userCache.set(updatedUser.id.toString(), updatedUser);

    return updatedUser.tenantId;
  } catch (error) {
    console.error('Error updating user:', error);
    throw new Error('Error updating user');
  }
};

const getUsersByTenantId = async (tenantId: string) => {
  const users = await User.find({ tenantId });

  return users;
};

const usersService = { selectTenant, getUserById, getUsersByTenantId };

export { usersService };
