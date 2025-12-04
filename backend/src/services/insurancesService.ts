import Insurance, { IInsurance } from '../models/Insurance';
import Vehicle from '../models/Vehicle';

interface QueryParams {
  vehicleId?: string;
  insuranceType?: string;
  status?: string;
  page?: string;
  limit?: string;
}

export const insurancesService = {
  async getAll(tenantId: string, queryParams: QueryParams) {
    const { vehicleId, insuranceType, page = '1', limit = '50' } = queryParams;
    
    const filter: any = { tenantId };
    if (vehicleId) filter.vehicleId = vehicleId;
    if (insuranceType) filter.insuranceType = insuranceType;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const insurances = await Insurance.find(filter)
      .populate('vehicleId', 'make vehicleModel licensePlate vin')
      .sort({ endDate: 1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Insurance.countDocuments(filter);

    return {
      data: insurances,
      pagination: {
        current: pageNum,
        total: Math.ceil(total / limitNum),
        count: insurances.length,
        totalCount: total,
      },
    };
  },

  async getById(id: string, tenantId: string) {
    const insurance = await Insurance.findOne({ _id: id, tenantId })
      .populate('vehicleId', 'make vehicleModel licensePlate vin')
      .lean();
    return insurance;
  },

  async create(data: Partial<IInsurance>, tenantId: string) {
    const vehicle = await Vehicle.findOne({ _id: data.vehicleId, tenantId });
    if (!vehicle) throw new Error('Vehicle not found');

    const insurance = new Insurance({
      ...data,
      tenantId,
      vehicleId: data.vehicleId,
    });

    return await insurance.save();
  },

  async update(id: string, data: Partial<IInsurance>, tenantId: string) {
    if (data.vehicleId) {
      const vehicle = await Vehicle.findOne({ _id: data.vehicleId, tenantId });
      if (!vehicle) throw new Error('Vehicle not found');
    }

    const insurance = await Insurance.findOneAndUpdate(
      { _id: id, tenantId },
      { $set: data },
      { new: true, runValidators: true }
    ).populate('vehicleId', 'make vehicleModel licensePlate vin');

    return insurance;
  },

  async delete(id: string, tenantId: string) {
    const insurance = await Insurance.findOneAndDelete({ _id: id, tenantId });
    return insurance;
  },

  async getExpiringSoon(tenantId: string, days: number = 30) {
    const today = new Date();
    const futureDate = new Date(today.getTime() + days * 24 * 60 * 60 * 1000);

    const insurances = await Insurance.find({
      tenantId,
      endDate: { $gte: today, $lte: futureDate },
    })
      .populate('vehicleId', 'make vehicleModel licensePlate vin')
      .sort({ endDate: 1 })
      .lean();

    return insurances;
  },
};

