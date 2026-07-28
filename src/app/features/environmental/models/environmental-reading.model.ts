export type ReadingType = 'TEMPERATURE' | 'HUMIDITY' | 'POWER_DRAW' | 'UPS_STATUS' | 'COOLING_STATUS';
export type ReadingStatus = 'NORMAL' | 'WARNING' | 'CRITICAL';

export interface EnvironmentalReadingRequest {
  hallId: number;
  sensorId: string;
  readingType: ReadingType;
  value: number;
  unit: string;
}

export interface EnvironmentalReadingResponse {
  readingId: number;
  hallId: number;
  sensorId: string;
  readingType: ReadingType;
  value: number;
  unit: string;
  readingTime: string;
  status: ReadingStatus;
}