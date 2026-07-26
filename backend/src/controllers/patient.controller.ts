import { Response, NextFunction } from 'express';
import { Patient } from '../models/Patient.js';
import { AuthRequest } from '../middlewares/auth.js';

export const getPatients = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search } = req.query;
    let query: any = {};

    if (search) {
      const searchStr = String(search);
      query = {
        $or: [
          { name: { $regex: searchStr, $options: 'i' } },
          { nic: { $regex: searchStr, $options: 'i' } },
          { tel: { $regex: searchStr, $options: 'i' } },
          { address: { $regex: searchStr, $options: 'i' } },
        ],
      };
    }

    const patients = await Patient.find(query).populate({
      path: 'userId',
      select: 'email role',
    });

    res.status(200).json({ success: true, count: patients.length, data: patients });
  } catch (error) {
    next(error);
  }
};

export const getPatientById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const patient = await Patient.findById(id).populate({
      path: 'userId',
      select: 'email role',
    });

    if (!patient) {
      res.status(404).json({ success: false, message: 'Patient not found' });
      return;
    }

    res.status(200).json({ success: true, data: patient });
  } catch (error) {
    next(error);
  }
};
