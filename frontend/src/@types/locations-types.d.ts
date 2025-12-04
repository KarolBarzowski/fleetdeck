declare module 'locations-types' {
  interface ILocation {
    id: string;
    name: string;
    address?: string;
    city?: string;
    postalCode?: string;
    country?: string;
  }
}
