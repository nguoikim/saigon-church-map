export interface Church {
  id: string;
  name: string;
  address: string;
  district: string;
  latitude: number;
  longitude: number;
  serviceTimes: string[];
  pastor?: string;
  contact?: string;
  denomination?: string;
}

export interface VisitLog {
  churchId: string;
  visitedAt: string; // YYYY-MM-DD
  notes: string;
  rating?: number; // 1-5
}

export interface UserState {
  visitedChurches: Record<string, VisitLog>;
  customChurches?: Record<string, Church>;
  lastSyncedAt?: string;
}

export type FilterStatus = 'all' | 'visited' | 'unvisited';

export interface FilterState {
  status: FilterStatus;
  district: string;
  searchQuery: string;
}
