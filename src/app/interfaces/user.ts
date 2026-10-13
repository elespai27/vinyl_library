export interface User {
  id?: string;
  uid: string;
  username: string;
  email: string;
  avatar?: string;
  pushToken?: string;
  geolocation?: { lat: number | null; lng: number | null; address: string } | null;
}
