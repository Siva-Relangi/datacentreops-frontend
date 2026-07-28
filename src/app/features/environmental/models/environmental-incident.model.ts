export type IncidentType = 'TEMPERATURE_EXCURSION' | 'HUMIDITY_ALARM' | 'POWER_OUTAGE' | 'COOLING_FAILURE' | 'WATER_LEAK';
export type IncidentStatus = 'ACTIVE' | 'RESOLVED' | 'REPORTED';

export interface EnvironmentalIncidentResponse {
  incidentId: number;
  hallId: number;
  incidentType: IncidentType;
  startTime: string;
  resolvedTime: string | null;
  assignedEngineerId: number | null;
  impactSummary: string;
  status: IncidentStatus;
}