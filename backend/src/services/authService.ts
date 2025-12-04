import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ILoginPayload, IRegisterPayload } from '../types/authTypes';
import { User } from '../models/User';
import { usersService } from './usersService';

const register = async (payload: IRegisterPayload) => {
  const existingUser = await User.findOne({ email: payload.email });
  if (existingUser) {
    throw new Error('User already exists');
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const newUser = new User({
    email: payload.email,
    password: hashedPassword,
    firstName: payload.firstName,
    lastName: payload.lastName,
  });

  await newUser.save();

  const accessToken = jwt.sign(
    { userId: newUser.id, email: newUser.email },
    process.env.JWT_SECRET as string,
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign({ userId: newUser.id }, process.env.JWT_REFRESH_SECRET as string, {
    expiresIn: '7d',
  });

  return { accessToken, refreshToken };
};

const login = async (payload: ILoginPayload) => {
  const user = await User.findOne({ email: payload.email }).select('+password');
  if (!user) {
    throw new Error('Invalid credentials');
  }

  const isMatch = await bcrypt.compare(payload.password, user.password!);
  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  const accessToken = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET as string,
    { expiresIn: '15m' }
  );

  const refreshToken = jwt.sign({ userId: user.id }, process.env.JWT_REFRESH_SECRET as string, {
    expiresIn: '7d',
  });

  return { accessToken, refreshToken };
};

const logout = async () => {
  return { message: 'Logged out successfully' };
};

const renewToken = async (refreshToken: string) => {
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET as string) as {
      userId: string;
    };

    const user = await usersService.getUserById(decoded.userId);
    if (!user) {
      throw new Error('User not found');
    }

    const newToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET as string,
      { expiresIn: '15m' }
    );

    return { accessToken: newToken };
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
};

const generatePasswordResetToken = async (userId: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new Error('User not found');
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_RESET_PASSWORD_SECRET as string, {
    expiresIn: '1h',
  });

  return token;
};

const resetPassword = async (token: string, newPassword: string) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_RESET_PASSWORD_SECRET as string) as {
      userId: string;
    };

    const user = await User.findById(decoded.userId);
    if (!user) {
      throw new Error('User not found');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    return { message: 'Hasło zostało zresetowane' };
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

const authService = {
  register,
  login,
  logout,
  renewToken,
  generatePasswordResetToken,
  resetPassword,
};

export { authService };
