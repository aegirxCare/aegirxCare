export type ThemeMode = 'aegirx-light' | 'aegirx-dark';
export type DensityMode = 'compact' | 'standard' | 'touch';
export type SemanticTone = 'success' | 'warning' | 'error' | 'info' | 'allergy' | 'neutral';

export interface BreadcrumbItem {
  label: string;
  route?: string;
}

export interface AllergyItem {
  id: string;
  substance: string;
  severity: 'severe' | 'moderate' | 'intolerance';
  reaction: string;
  blockedClasses?: string;
  verifiedBy: string;
  verifiedDate: string;
}

export interface PatientRecord {
  id: string;
  ipp: string;
  birthName: string;
  usedName?: string;
  firstName: string;
  dob: string;
  ageLabel: string;
  sex: 'F' | 'M' | 'I';
  insStatus: 'qualified' | 'unverified';
  hasWardHomonym: boolean;
  unit: string;
  room: string;
  attendingPhysician: string;
  weightKg: number;
  weightDate: string;
  egfrMlMin: number;
  egfrDate: string;
  bloodPressure: string;
  heartRateBpm: number;
  potassiumMmol: number;
  allergiesStatus: 'documented' | 'nkda' | 'unassessed';
  allergies: AllergyItem[];
  clinicalFlags: string[];
}

export interface PrescriptionOrder {
  id: string;
  patientId: string;
  dciName: string;
  tallManLabel: string;
  singleDose: string;
  unit: string;
  route: string;
  schedule: string;
  dailySummary: string;
  indication: string;
  prescriber: string;
  puiStatus: 'validated' | 'intervention' | 'pending';
  isHighAlert: boolean;
  isLasa: boolean;
  hasRenalWarning: boolean;
  lastAdministered?: string;
  fhirId: string;
}

export interface MarSlot {
  time: string;
  status: 'given' | 'due' | 'overdue' | 'planned' | 'none';
  label?: string;
  nurseInitials?: string;
}

export interface MarRow {
  id: string;
  patientId: string;
  medication: string;
  dose: string;
  routeNote: string;
  isHighAlert?: boolean;
  slots: MarSlot[];
}

export interface PuiQueueItem {
  id: string;
  patientName: string;
  unitMeta: string;
  medication: string;
  isLasa?: boolean;
  dailyDose: string;
  alertType: 'warning' | 'success' | 'error';
  alertLabel: string;
  status: 'pending' | 'validated' | 'intervened';
}

export interface GmaoAsset {
  id: string;
  name: string;
  location: string;
  maintenanceInfo: string;
  status: 'operational' | 'out_of_service' | 'maintenance';
  statusLabel: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  rpps: string;
  action: string;
  tone: SemanticTone;
  target: string;
  justification: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: Exclude<SemanticTone, 'allergy' | 'neutral'>;
}
