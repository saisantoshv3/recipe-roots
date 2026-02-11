
export interface OriginPoint {
  era: string;
  location: string;
  lat: number;
  lng: number;
  description: string;
  ancestralName?: string;
  meaning?: string;
}

export interface RecipeHistory {
  dish: string;
  definition: string;
  narrative: string;
  origins: OriginPoint[];
}

export interface AppState {
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
  historyData: RecipeHistory | null;
}
