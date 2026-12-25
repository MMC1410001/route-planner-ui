// API Client for Route Optimizer Backend

const API_BASE = import.meta.env.VITE_API_URL;

// Types
export interface Employee {
  employee_id: string;
  employee_name: string;
}

export interface Location {
  lat: number;
  lng: number;
}

export interface MissingSummary {
  missing_count: number;
  examples: Record<string, unknown>[];
}

export interface DetectedColumns {
  id_col: string;
  name_col: string;
  lat_col: string;
  lng_col: string;
}

export interface CSVUploadResponse {
  status?: 'ok' | 'mapping_required';
  employees: Employee[];
  detected: Partial<DetectedColumns>;
  missing_fields?: string[];
  columns?: string[];
  total_rows: number;
}

export interface ColumnMapping {
  id_col: string;
  name_col: string;
  lat_col: string;
  lng_col: string;
}

export interface CsvEmployeeSummary {
  employee_id: string;
  employee_name: string;
  valid_count: number;
  missing_summary: MissingSummary;
}

export interface CsvEmployeeLocations {
  employee_id: string;
  employee_name: string;
  locations: Array<
    [number, number] | { lat: number; lng: number; index?: number }
  >;
}

export interface OptimizeResponse {
  employee_id: string;
  employee_name: string;
  optimized_locations: [number, number][];
  google_maps_url: string | null;
  batches?: OptimizeResponse[];
  batch_number?: number;
  provider?: 'google' | 'ola' | string;
  total_distance_km?: number;
  total_time_minutes?: number;
  missing_summary?: MissingSummary;
  trimmed?: number;
  max_allowed_points?: number;
  directions?: OlaDirectionsResponse;
  raw_result?: OlaRouteResult | Record<string, unknown>;
}

export interface OlaRouteResult {
  routes: OlaRoute[];
}

export interface OlaRoute {
  legs: OlaLeg[];
  waypoint_order?: number[];
}

export interface OlaLeg {
  distance: number;
  duration: number;
  start_address?: string;
  end_address?: string;
  readable_distance?: string;
  readable_duration?: string;
  steps?: OlaStep[];
}

export interface OlaStep {
  instructions: string;
  distance: number;
  duration: number;
  readable_distance?: string;
  readable_duration?: string;
}

export interface OlaDirectionsResponse {
  geometry: [number, number][];
  distance?: number;
  duration?: number;
  legs?: OlaLeg[];
  steps?: OlaStep[];
  trimmed?: number;
  max_allowed_points?: number;
}

export interface HistoryEntry {
  timestamp: string;
  employee_id: string;
  employee_name: string;
  stops_count: number;
  distance?: number;
  time?: number;
  provider?: string;
  google_maps_url?: string;
  missing_count?: number;
  optimized_locations?: [number, number][];
}

// API Functions
export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/history`, { method: 'GET' });
    return res.ok;
  } catch {
    return false;
  }
}

export async function uploadCSV(file: File): Promise<CSVUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/api/csv/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Upload failed' }));
    throw new Error(error.detail || 'Upload failed');
  }

  return res.json();
}

export async function setCsvMapping(mapping: ColumnMapping): Promise<CSVUploadResponse> {
  const res = await fetch(`${API_BASE}/api/csv/mapping`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(mapping),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Mapping failed' }));
    throw new Error(error.detail || 'Mapping failed');
  }

  return res.json();
}

export async function optimizeFromCSV(
  employeeId: string,
  roundTrip: boolean,
  selectedIndices?: number[],
  batchNumber?: number
): Promise<OptimizeResponse> {
  const payload: Record<string, unknown> = {
    employee_id: employeeId,
    round_trip: roundTrip,
  };

  if (typeof batchNumber === 'number') {
    payload.batch_number = batchNumber;
  }

  if (selectedIndices && selectedIndices.length > 0) {
    payload.selected_indices = selectedIndices;
  }

  const res = await fetch(`${API_BASE}/api/csv/optimize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Optimization failed' }));
    throw new Error(error.detail || 'Optimization failed');
  }

  return res.json();
}

export async function getCsvEmployeeSummary(
  employeeId: string
): Promise<CsvEmployeeSummary> {
  const res = await fetch(`${API_BASE}/api/csv/summary`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      employee_id: employeeId,
    }),
  });

  if (!res.ok) {
    const raw = await res.text().catch(() => '');
    let detail = '';
    try {
      detail = raw ? (JSON.parse(raw).detail as string) : '';
    } catch {
      detail = raw;
    }
    throw new Error(detail || `Summary failed (${res.status})`);
  }

  return res.json();
}

export async function getCsvEmployeeLocations(
  employeeId: string,
  roundTrip: boolean
): Promise<CsvEmployeeLocations> {
  const res = await fetch(`${API_BASE}/api/csv/employee-data`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      employee_id: employeeId,
      round_trip: roundTrip,
    }),
  });

  if (!res.ok) {
    const raw = await res.text().catch(() => '');
    let detail = '';
    try {
      detail = raw ? (JSON.parse(raw).detail as string) : '';
    } catch {
      detail = raw;
    }
    throw new Error(detail || `Locations failed (${res.status})`);
  }

  return res.json();
}

export async function optimizeManual(
  employeeId: string,
  employeeName: string,
  locations: [number, number][],
  roundTrip: boolean,
  batchNumber?: number
): Promise<OptimizeResponse> {
  const payload: Record<string, unknown> = {
    employee_id: employeeId,
    employee_name: employeeName,
    locations,
    round_trip: roundTrip,
  };

  if (typeof batchNumber === 'number') {
    payload.batch_number = batchNumber;
  }

  const res = await fetch(`${API_BASE}/api/manual/optimize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Optimization failed' }));
    throw new Error(error.detail || 'Optimization failed');
  }

  return res.json();
}

export async function getHistory(): Promise<HistoryEntry[]> {
  const res = await fetch(`${API_BASE}/api/history`);
  if (!res.ok) return [];
  return res.json();
}

export async function clearHistory(): Promise<void> {
  await fetch(`${API_BASE}/api/history`, { method: 'DELETE' });
}

export async function deleteHistoryEntry(index: number): Promise<void> {
  await fetch(`${API_BASE}/api/history/${index}`, { method: 'DELETE' });
}

export function getHistoryCSVUrl(): string {
  return `${API_BASE}/api/history.csv`;
}
