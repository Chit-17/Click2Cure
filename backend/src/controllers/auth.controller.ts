import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Patient } from '../models/Patient.js';
import { Doctor } from '../models/Doctor.js';
import { Staff } from '../models/Staff.js';
import { Appointment } from '../models/Appointment.js';
import { AuthRequest } from '../middlewares/auth.js';
import { loginSchema, registerSchema } from '../validators/auth.validator.js';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkeyclick2cure2026';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || `${JWT_SECRET}.refresh`;

export const register = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const validatedData = registerSchema.parse(req.body);
    const normalizedEmail = validatedData.email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      res.status(400).json({ success: false, message: 'Already have an account for this Email address.' });
      return;
    }

    const newUser = new User({
      email: normalizedEmail,
      password: validatedData.password,
      role: 'patient',
      isActive: true,
      isVerified: true,
    });
    await newUser.save();

    const newPatient = new Patient({
      userId: newUser._id,
      name: `${validatedData.fname} ${validatedData.lname}`,
      address: validatedData.address,
      nic: validatedData.nic,
      dob: new Date(validatedData.dob),
      tel: validatedData.tele,
    });
    await newPatient.save();

    const token = jwt.sign(
      { id: newUser._id, email: newUser.email, role: newUser.role, profileId: newPatient._id },
      JWT_SECRET,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { id: newUser._id },
      JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      success: true,
      token,
      refreshToken,
      user: {
        id: newUser._id,
        email: newUser.email,
        role: newUser.role,
        profile: newPatient,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      res.status(400).json({ success: false, message: 'Wrong credentials: Invalid email or password' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ success: false, message: 'This account is disabled.' });
      return;
    }

    if (user.isVerified === false) {
      res.status(403).json({ success: false, message: 'This account is not verified.' });
      return;
    }

    const isMatch = await (user as any).comparePassword(password);
    if (!isMatch) {
      res.status(400).json({ success: false, message: 'Wrong credentials: Invalid email or password' });
      return;
    }

    let profile: any = null;
    let profileId: string | null = null;

    if (user.role === 'patient') {
      profile = await Patient.findOne({ userId: user._id });
      if (profile) profileId = profile._id.toString();
    } else if (user.role === 'doctor') {
      profile = await Doctor.findOne({ userId: user._id });
      if (profile) profileId = profile._id.toString();
    } else {
      profile = await Staff.findOne({ userId: user._id });
      if (profile) profileId = profile._id.toString();
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, profileId },
      JWT_SECRET,
      { expiresIn: '15m' }
    );
    const refreshToken = jwt.sign(
      { id: user._id },
      JWT_REFRESH_SECRET,
      { expiresIn: '7d' }
    );

    user.lastLoginAt = new Date();
    await user.save();

    res.status(200).json({
      success: true,
      token,
      refreshToken,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    let profile = null;
    if (user.role === 'patient') {
      profile = await Patient.findOne({ userId: user._id });
    } else if (user.role === 'doctor') {
      profile = await Doctor.findOne({ userId: user._id });
    } else {
      profile = await Staff.findOne({ userId: user._id });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        profile,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { name, address, nic, dob, tel, email, password } = req.body;

    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ success: false, message: 'This account is disabled.' });
      return;
    }

    // Check if new email is taken
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        res.status(400).json({ success: false, message: 'Email already in use' });
        return;
      }
      user.email = email;
    }

    if (password) {
      user.password = password; // will be hashed automatically on save
    }
    await user.save();

    let updatedProfile = null;
    if (user.role === 'patient') {
      updatedProfile = await Patient.findOneAndUpdate(
        { userId: user._id },
        { name, address, nic, dob: dob ? new Date(dob) : undefined, tel },
        { new: true, runValidators: true }
      );
    } else if (user.role === 'doctor') {
      updatedProfile = await Doctor.findOneAndUpdate(
        { userId: user._id },
        { name, nic, tel },
        { new: true, runValidators: true }
      );
    } else {
      updatedProfile = await Staff.findOneAndUpdate(
        { userId: user._id },
        { name, nic, tel },
        { new: true, runValidators: true }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        profile: updatedProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAccount = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const userId = req.user.id;
    const role = req.user.role;

    if (role === 'patient') {
      const patient = await Patient.findOne({ userId });
      if (patient) {
        // Delete all appointments of this patient
        await Appointment.deleteMany({ patientId: patient._id });
        await Patient.deleteOne({ _id: patient._id });
      }
    } else if (role === 'doctor') {
      const doctor = await Doctor.findOne({ userId });
      if (doctor) {
        await Doctor.deleteOne({ _id: doctor._id });
      }
    } else {
      await Staff.deleteOne({ userId });
    }

    await User.deleteOne({ _id: userId });

    res.status(200).json({
      success: true,
      message: 'Account deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(401).json({ success: false, message: 'Refresh token is required' });
      return;
    }

    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as { id: string };
    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid refresh token' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ success: false, message: 'This account is disabled.' });
      return;
    }

    if (user.isVerified === false) {
      res.status(403).json({ success: false, message: 'This account is not verified.' });
      return;
    }

    let profileId: string | null = null;
    if (user.role === 'patient') {
      const p = await Patient.findOne({ userId: user._id });
      if (p) profileId = p._id.toString();
    } else if (user.role === 'doctor') {
      const d = await Doctor.findOne({ userId: user._id });
      if (d) profileId = d._id.toString();
    } else {
      const s = await Staff.findOne({ userId: user._id });
      if (s) profileId = s._id.toString();
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role, profileId },
      JWT_SECRET,
      { expiresIn: '15m' }
    );

    res.status(200).json({
      success: true,
      token,
    });
  } catch (error) {
    res.status(403).json({ success: false, message: 'Invalid or expired refresh token' });
  }
};
