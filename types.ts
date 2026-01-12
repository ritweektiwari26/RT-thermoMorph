
export type Unit = 'C' | 'F' | 'K';

export interface TempState {
  celsius: number;
}

export interface AIAdvice {
  sensation: string;
  clothing: string;
}

export const TEMP_LIMITS = {
  min: -100, // Celsius
  max: 100   // Celsius
};
