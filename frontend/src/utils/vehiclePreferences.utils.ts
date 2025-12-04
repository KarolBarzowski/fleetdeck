import { LocalStorageKeys } from '@enums/localStorage';

const MAX_RECENTLY_USED = 10;
const MAX_FAVORITES = 50;

export interface RecentlyUsedVehicle {
  vehicleId: string;
  timestamp: string;
}

export interface FavoriteVehicle {
  vehicleId: string;
  addedAt: string;
}

export const getFavoriteVehicles = (): string[] => {
  try {
    const stored = localStorage.getItem(LocalStorageKeys.FAVORITE_VEHICLES);
    if (!stored) return [];
    const favorites: FavoriteVehicle[] = JSON.parse(stored);
    return favorites.map((f) => f.vehicleId);
  } catch {
    return [];
  }
};

export const addToFavorites = (vehicleId: string): void => {
  try {
    const stored = localStorage.getItem(LocalStorageKeys.FAVORITE_VEHICLES);
    const favorites: FavoriteVehicle[] = stored ? JSON.parse(stored) : [];
    
    if (favorites.some((f) => f.vehicleId === vehicleId)) {
      return;
    }
    
    if (favorites.length >= MAX_FAVORITES) {
      favorites.sort((a, b) => new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime());
      favorites.shift();
    }
    
    favorites.push({ vehicleId, addedAt: new Date().toISOString() });
    localStorage.setItem(LocalStorageKeys.FAVORITE_VEHICLES, JSON.stringify(favorites));
  } catch (error) {
    console.error('Error adding to favorites:', error);
  }
};

export const removeFromFavorites = (vehicleId: string): void => {
  try {
    const stored = localStorage.getItem(LocalStorageKeys.FAVORITE_VEHICLES);
    if (!stored) return;
    
    const favorites: FavoriteVehicle[] = JSON.parse(stored);
    const filtered = favorites.filter((f) => f.vehicleId !== vehicleId);
    localStorage.setItem(LocalStorageKeys.FAVORITE_VEHICLES, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing from favorites:', error);
  }
};

export const isFavorite = (vehicleId: string): boolean => {
  return getFavoriteVehicles().includes(vehicleId);
};

export const getRecentlyUsedVehicles = (): string[] => {
  try {
    const stored = localStorage.getItem(LocalStorageKeys.RECENTLY_USED_VEHICLES);
    if (!stored) return [];
    const recent: RecentlyUsedVehicle[] = JSON.parse(stored);
    return recent
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .map((r) => r.vehicleId);
  } catch {
    return [];
  }
};

export const addToRecentlyUsed = (vehicleId: string): void => {
  try {
    const stored = localStorage.getItem(LocalStorageKeys.RECENTLY_USED_VEHICLES);
    const recent: RecentlyUsedVehicle[] = stored ? JSON.parse(stored) : [];
    
    const filtered = recent.filter((r) => r.vehicleId !== vehicleId);
    
    filtered.unshift({ vehicleId, timestamp: new Date().toISOString() });
    
    const limited = filtered.slice(0, MAX_RECENTLY_USED);
    
    localStorage.setItem(LocalStorageKeys.RECENTLY_USED_VEHICLES, JSON.stringify(limited));
  } catch (error) {
    console.error('Error adding to recently used:', error);
  }
};

export const trackVehicleUsage = (vehicleId: string): void => {
  addToRecentlyUsed(vehicleId);
};

