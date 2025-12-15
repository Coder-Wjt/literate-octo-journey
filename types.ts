export enum AppState {
  HOME = 'HOME',
  CAMERA = 'CAMERA',
  PREVIEW = 'PREVIEW',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT',
}

export interface Era {
  id: string;
  name: string;
  description: string;
  prompt: string;
  icon: string; // Emoji or simple string identifier
  color: string;
}

export interface AnalysisResult {
  text: string;
  isLoading: boolean;
}
