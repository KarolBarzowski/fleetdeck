import Repair, { IRepair, RepairStatus } from '../models/Repair';
import Vehicle from '../models/Vehicle';

interface QueryParams {
  vehicleId?: string;
  status?: string;
  type?: string;
  page?: string;
  limit?: string;
}

export const repairsService = {
  async getAll(tenantId: string, queryParams: QueryParams) {
    const { vehicleId, status, type, page = '1', limit = '50' } = queryParams;
    
    const filter: any = { tenantId };
    if (vehicleId) filter.vehicleId = vehicleId;
    if (status) filter.status = status;
    if (type) filter.type = type;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const repairs = await Repair.find(filter)
      .populate('vehicleId', 'make vehicleModel licensePlate vin')
      .sort({ repairDate: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Repair.countDocuments(filter);

    return {
      data: repairs,
      pagination: {
        current: pageNum,
        total: Math.ceil(total / limitNum),
        count: repairs.length,
        totalCount: total,
      },
    };
  },

  async getById(id: string, tenantId: string) {
    const repair = await Repair.findOne({ _id: id, tenantId })
      .populate('vehicleId', 'make vehicleModel licensePlate vin')
      .lean();
    return repair;
  },

  async create(data: Partial<IRepair>, tenantId: string) {
    const vehicle = await Vehicle.findOne({ _id: data.vehicleId, tenantId });
    if (!vehicle) throw new Error('Vehicle not found');

    const repair = new Repair({
      ...data,
      tenantId,
      vehicleId: data.vehicleId,
    });

    return await repair.save();
  },

  async update(id: string, data: Partial<IRepair>, tenantId: string) {
    if (data.vehicleId) {
      const vehicle = await Vehicle.findOne({ _id: data.vehicleId, tenantId });
      if (!vehicle) throw new Error('Vehicle not found');
    }

    const repair = await Repair.findOneAndUpdate(
      { _id: id, tenantId },
      { $set: data },
      { new: true, runValidators: true }
    ).populate('vehicleId', 'make vehicleModel licensePlate vin');

    return repair;
  },

  async delete(id: string, tenantId: string) {
    const repair = await Repair.findOneAndDelete({ _id: id, tenantId });
    return repair;
  },

  async updateStatus(id: string, status: RepairStatus, tenantId: string) {
    const updateData: any = { status };
    
    if (status === RepairStatus.COMPLETED) {
      updateData.completionDate = new Date();
    }

    const repair = await Repair.findOneAndUpdate(
      { _id: id, tenantId },
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('vehicleId', 'make vehicleModel licensePlate vin');

    return repair;
  },

  async getByVehicle(vehicleId: string, tenantId: string) {
    const repairs = await Repair.find({ vehicleId, tenantId })
      .sort({ repairDate: -1 })
      .lean();
    
    return repairs;
  },
};

