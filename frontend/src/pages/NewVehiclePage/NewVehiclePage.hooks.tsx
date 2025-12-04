import { getModels } from 'car-info';
import { useEffect } from 'react';
import { useWatch, useFormContext } from 'react-hook-form';
import decodeVin from 'vin-decode';

export const useVinDecoder = () => {
  const { setValue, trigger, control } = useFormContext();
  const vin = useWatch({ name: 'vin', control });

  useEffect(() => {
    const fetchData = async () => {
      if (!vin || vin.length < 17) return;

      const data = decodeVin(vin).decode();
      if (data) {
        if (data.manufacturer) {
          setValue('make', data.manufacturer);
          trigger('make');
        }
        if (data.year) {
          setValue('year', data.year);
          trigger('year');
        }
        if (data.details) {
          const models = getModels(data.manufacturer) as string[];
          if (models && models.length > 0) {
            const model = models.find((m) => m.toLowerCase() === data.details.toLowerCase());
            if (model) {
              setValue('vehicleModel', model);
              trigger('vehicleModel');
            }
          }
        }
      }
    };

    fetchData();
  }, [vin, setValue, trigger]);
};
