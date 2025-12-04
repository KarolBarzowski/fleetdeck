declare module 'vin-decode' {
  interface VinDecode {
    decode: () => DecodedVin;
    split: () => SplittedVin;
    validate: () => boolean;
  }

  interface DecodedVin {
    assemblyPlant: string;
    country: string;
    details: string;
    manufacturer: string;
    possibleYears: number[];
    securityCode: string;
    serialNumber: string;
    year: number;
  }

  interface SplittedVin {
    country: string;
    manufacturer: string;
    details: string;
    securityCode: string;
    year: string;
    assemblyPlant: string;
    serialNumber: string;
  }

  export default function decodeVin(vin: string): VinDecode;
}
