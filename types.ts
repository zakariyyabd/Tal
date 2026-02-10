export type EntityType = 'customer' | 'driver' | 'conveyor' | 'worker';

export interface Entity {
  id: string;
  name: string;
}

export interface AppData {
  customers: Entity[];
  drivers: Entity[];
  conveyors: Entity[];
  workers: Entity[];
}

export interface ScheduleEntry {
  id: string;
  customer: string;
  driver: string;
  conveyor: string;
  workers: string; // Keeping as string to allow free typing or multiple selection representation
  notes: string;
}