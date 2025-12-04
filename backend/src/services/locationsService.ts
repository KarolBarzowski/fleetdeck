import { ILocation, Location } from '../models/Location';

const getLocations = async (tenantId: string) => {
  const locations = await Location.find({ tenantId });

  return locations;
};

const createLocation = async (
  tenantId: string,
  locationData: Pick<ILocation, 'name' | 'country' | 'city' | 'address' | 'postalCode'>
) => {
  const location = new Location({
    ...locationData,
    tenantId,
  });

  await location.save();
  return location;
};

const editLocation = async (
  tenantId: string,
  locationId: string,
  locationData: Pick<ILocation, 'name' | 'country' | 'city' | 'address' | 'postalCode'>
) => {
  const location = await Location.findOneAndUpdate(
    { tenantId, _id: locationId },
    { ...locationData },
    { new: true }
  );
  if (!location) {
    throw new Error('Location not found');
  }
  return location;
};

const deleteLocation = async (tenantId: string, locationId: string) => {
  const location = await Location.findOneAndDelete({ tenantId, _id: locationId });
  if (!location) {
    throw new Error('Location not found');
  }
  return location;
};

const getLocationById = async (tenantId: string, locationId: string) => {
  const location = await Location.findOne({ tenantId, _id: locationId });
  if (!location) {
    throw new Error('Location not found');
  }
  return location;
};

const locationsService = {
  getLocations,
  createLocation,
  getLocationById,
  editLocation,
  deleteLocation,
};

export { locationsService };
