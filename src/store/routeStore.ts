import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Employee, OptimizeResponse, MissingSummary, DetectedColumns, HistoryEntry } from '@/lib/api';

export type WorkflowMode = 'csv' | 'manual';
export type LocationInputMode = 'form' | 'table' | 'map';

export interface LocalHistoryEntry {
  timestamp: string;
  employee_id: string;
  employee_name: string;
  stops_count: number;
  optimized_sequence: string;
  google_maps_url: string;
  missing_summary: MissingSummary;
  optimized_locations: [number, number][];
  provider?: string;
  distance?: number;
  time?: number;
}

interface RouteState {
  // API Status
  apiConnected: boolean;
  setApiConnected: (connected: boolean) => void;

  // Settings
  roundTrip: boolean;
  setRoundTrip: (value: boolean) => void;
  showDetails: boolean;
  setShowDetails: (value: boolean) => void;
  showHistory: boolean;
  setShowHistory: (value: boolean) => void;

  // Workflow
  workflowMode: WorkflowMode;
  setWorkflowMode: (mode: WorkflowMode) => void;

  // Employee
  employeeConfirmed: boolean;
  employeeId: string;
  employeeName: string;
  confirmEmployee: (id: string, name: string) => void;
  resetEmployee: () => void;

  // CSV Mode
  csvEmployees: Employee[];
  csvDetectedColumns: Partial<DetectedColumns> | null;
  csvTotalRows: number;
  setCsvData: (employees: Employee[], detected: Partial<DetectedColumns>, totalRows: number) => void;
  clearCsvData: () => void;

  // Manual Mode - Location Input
  locationInputMode: LocationInputMode;
  setLocationInputMode: (mode: LocationInputMode) => void;
  locationsForm: [number, number][];
  locationsTable: [number, number][];
  locationsMap: [number, number][];
  lastMapClick: [number, number] | null;
  addLocationForm: (lat: number, lng: number) => void;
  removeLocationForm: (index: number) => void;
  clearLocationsForm: () => void;
  setLocationsTable: (locations: [number, number][]) => void;
  clearLocationsTable: () => void;
  addLocationMap: (lat: number, lng: number) => void;
  clearLocationsMap: () => void;
  setLastMapClick: (click: [number, number] | null) => void;

  // Current Route Result
  routeResult: OptimizeResponse | null;
  originalLocations: [number, number][];
  optimizedLocations: [number, number][];
  lastMissingSummary: MissingSummary | null;
  setRouteResult: (result: OptimizeResponse, originalLocations: [number, number][]) => void;
  clearCurrentRoute: () => void;

  // History (local storage)
  routeHistory: LocalHistoryEntry[];
  addToHistory: (entry: LocalHistoryEntry) => void;
  removeFromHistory: (index: number) => void;
  clearHistory: () => void;
}

export const useRouteStore = create<RouteState>()(
  persist(
    (set, get) => ({
      // API Status
      apiConnected: false,
      setApiConnected: (connected) => set({ apiConnected: connected }),

      // Settings
      roundTrip: false,
      setRoundTrip: (value) => set({ roundTrip: value }),
      showDetails: false,
      setShowDetails: (value) => set({ showDetails: value }),
      showHistory: false,
      setShowHistory: (value) => set({ showHistory: value }),

      // Workflow
      workflowMode: 'csv',
      setWorkflowMode: (mode) => {
        const state = get();
        if (state.workflowMode !== mode) {
          set({
            workflowMode: mode,
            employeeConfirmed: false,
            routeResult: null,
            originalLocations: [],
            optimizedLocations: [],
            lastMissingSummary: null,
          });
        }
      },

      // Employee
      employeeConfirmed: false,
      employeeId: '',
      employeeName: '',
      confirmEmployee: (id, name) =>
        set({
          employeeConfirmed: true,
          employeeId: id,
          employeeName: name,
          routeResult: null,
          originalLocations: [],
          optimizedLocations: [],
          lastMissingSummary: null,
        }),
      resetEmployee: () =>
        set({
          employeeConfirmed: false,
          employeeId: '',
          employeeName: '',
          routeResult: null,
          originalLocations: [],
          optimizedLocations: [],
          lastMissingSummary: null,
        }),

      // CSV Mode
      csvEmployees: [],
      csvDetectedColumns: null,
      csvTotalRows: 0,
      setCsvData: (employees, detected, totalRows) =>
        set({
          csvEmployees: employees,
          csvDetectedColumns: detected,
          csvTotalRows: totalRows,
          employeeConfirmed: false,
          employeeId: '',
          employeeName: '',
          routeResult: null,
          originalLocations: [],
          optimizedLocations: [],
          lastMissingSummary: null,
        }),
      clearCsvData: () =>
        set({
          csvEmployees: [],
          csvDetectedColumns: null,
          csvTotalRows: 0,
          routeResult: null,
          originalLocations: [],
          optimizedLocations: [],
          lastMissingSummary: null,
        }),

      // Manual Mode - Location Input
      locationInputMode: 'form',
      setLocationInputMode: (mode) => set({ locationInputMode: mode }),
      locationsForm: [],
      locationsTable: [],
      locationsMap: [],
      lastMapClick: null,
      addLocationForm: (lat, lng) =>
        set((state) => ({
          locationsForm: [...state.locationsForm, [lat, lng]],
        })),
      removeLocationForm: (index) =>
        set((state) => ({
          locationsForm: state.locationsForm.filter((_, i) => i !== index),
        })),
      clearLocationsForm: () => set({ locationsForm: [] }),
      setLocationsTable: (locations) => set({ locationsTable: locations }),
      clearLocationsTable: () => set({ locationsTable: [] }),
      addLocationMap: (lat, lng) =>
        set((state) => ({
          locationsMap: [...state.locationsMap, [lat, lng]],
        })),
      clearLocationsMap: () => set({ locationsMap: [], lastMapClick: null }),
      setLastMapClick: (click) => set({ lastMapClick: click }),

      // Current Route Result
      routeResult: null,
      originalLocations: [],
      optimizedLocations: [],
      lastMissingSummary: null,
      setRouteResult: (result, originalLocations) => {
        const rawResult =
          result.raw_result && typeof result.raw_result === 'object'
            ? (result.raw_result as { routes?: Array<{ waypoint_order?: number[] }> })
            : null;
        const route = rawResult?.routes?.[0];
        const order = route?.waypoint_order || [];
        const optimizedLocations =
          result.optimized_locations && result.optimized_locations.length > 0
            ? result.optimized_locations
            : order.length > 0
            ? order.map((i) => originalLocations[i])
            : originalLocations;

        set({
          routeResult: result,
          originalLocations,
          optimizedLocations,
          lastMissingSummary: result.missing_summary || null,
        });
      },
      clearCurrentRoute: () =>
        set({
          routeResult: null,
          originalLocations: [],
          optimizedLocations: [],
          lastMissingSummary: null,
        }),

      // History
      routeHistory: [],
      addToHistory: (entry) =>
        set((state) => ({
          routeHistory: [entry, ...state.routeHistory],
        })),
      removeFromHistory: (index) =>
        set((state) => ({
          routeHistory: state.routeHistory.filter((_, i) => i !== index),
        })),
      clearHistory: () => set({ routeHistory: [] }),
    }),
    {
      name: 'route-optimizer-storage',
      partialize: (state) => ({
        routeHistory: state.routeHistory,
        roundTrip: state.roundTrip,
        showDetails: state.showDetails,
      }),
    }
  )
);
