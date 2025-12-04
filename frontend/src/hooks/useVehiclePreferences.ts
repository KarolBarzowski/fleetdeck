import { useState, useEffect, useCallback } from 'react';
import {
  getFavoriteVehicles,
  addToFavorites as addFavorite,
  removeFromFavorites as removeFavorite,
  isFavorite as checkIsFavorite,
  getRecentlyUsedVehicles,
  trackVehicleUsage,
} from '@utils/vehiclePreferences.utils';

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<string[]>(() => getFavoriteVehicles());

  const addToFavorites = useCallback((vehicleId: string) => {
    addFavorite(vehicleId);
    setFavorites(getFavoriteVehicles());
  }, []);

  const removeFromFavorites = useCallback((vehicleId: string) => {
    removeFavorite(vehicleId);
    setFavorites(getFavoriteVehicles());
  }, []);

  const toggleFavorite = useCallback(
    (vehicleId: string) => {
      if (favorites.includes(vehicleId)) {
        removeFromFavorites(vehicleId);
      } else {
        addToFavorites(vehicleId);
      }
    },
    [favorites, addToFavorites, removeFromFavorites]
  );

  const isFavorite = useCallback((vehicleId: string) => favorites.includes(vehicleId), [favorites]);

  return {
    favorites,
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    isFavorite,
  };
};

export const useRecentlyUsed = () => {
  const [recentlyUsed, setRecentlyUsed] = useState<string[]>(() => getRecentlyUsedVehicles());

  const addToRecentlyUsed = useCallback((vehicleId: string) => {
    trackVehicleUsage(vehicleId);
    setRecentlyUsed(getRecentlyUsedVehicles());
  }, []);

  return {
    recentlyUsed,
    addToRecentlyUsed,
  };
};

