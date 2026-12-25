import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  getCsvEmployeeLocations,
  getCsvEmployeeSummary,
  optimizeFromCSV,
  setCsvMapping,
  uploadCSV,
  type CSVUploadResponse,
  type CsvEmployeeLocations,
  type Employee,
  type OptimizeResponse,
} from '@/lib/api';
import { useRouteStore } from '@/store/routeStore';
import { createBatches, formatBatchLabel, type IndexedItem } from '@/lib/batches';
import { EmployeeSelector } from '@/components/csv/EmployeeSelector';
import { FileUploader } from '@/components/csv/FileUploader';
import { OptimizeButton } from '@/components/csv/OptimizeButton';
import { ResultPanelGoogle } from '@/components/csv/ResultPanelGoogle';

const MAX_LOCATIONS_ONE_WAY = 10;
const MAX_LOCATIONS_ROUND_TRIP = 9;

function normalizeCsvLocations(
  locations: CsvEmployeeLocations['locations']
): IndexedItem<[number, number]>[] {
  return locations.map((location, fallbackIndex) => {
    if (Array.isArray(location)) {
      return { item: location, index: fallbackIndex };
    }

    return {
      item: [location.lat, location.lng],
      index: typeof location.index === 'number' ? location.index : fallbackIndex,
    };
  });
}

interface UploadMeta {
  totalRows: number;
  status?: 'ok' | 'mapping_required';
}

export function CSVWorkflowOlaGoogle() {
  const { toast } = useToast();
  const { roundTrip, setRouteResult, addToHistory, clearCurrentRoute } = useRouteStore();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [confirmedEmployee, setConfirmedEmployee] = useState<Employee | null>(null);
  const [summary, setSummary] = useState<{
    valid_count?: number;
    missing_summary?: { missing_count?: number };
  } | null>(null);
  const [indexedLocations, setIndexedLocations] = useState<IndexedItem<[number, number]>[]>([]);
  const [selectedBatchIndex, setSelectedBatchIndex] = useState('0');
  const [optimizeResult, setOptimizeResult] = useState<OptimizeResponse | null>(null);
  const [uploadMeta, setUploadMeta] = useState<UploadMeta | null>(null);
  const [fileInputKey, setFileInputKey] = useState(Date.now());

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [mappingRequired, setMappingRequired] = useState(false);
  const [availableColumns, setAvailableColumns] = useState<string[]>([]);
  const [mappingError, setMappingError] = useState<string | null>(null);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [mappingSaving, setMappingSaving] = useState(false);
  const [mapping, setMapping] = useState({
    id_col: '',
    name_col: '',
    lat_col: '',
    lng_col: '',
  });

  const maxSelectable = roundTrip ? MAX_LOCATIONS_ROUND_TRIP : MAX_LOCATIONS_ONE_WAY;
  const validCount = summary?.valid_count ?? 0;
  const batches = createBatches(indexedLocations, roundTrip);
  const selectedBatch = batches[Number(selectedBatchIndex)] || batches[0];
  const canOptimize = !!confirmedEmployee && !!selectedBatch && selectedBatch.length >= 2;

  function resetAllOnNewUpload() {
    setEmployees([]);
    setSelectedEmployeeId('');
    setConfirmedEmployee(null);
    setSummary(null);
    setIndexedLocations([]);
    setSelectedBatchIndex('0');
    setOptimizeResult(null);
    setUploadMeta(null);
    setError('');
    setUploadError(null);
    setMappingRequired(false);
    setAvailableColumns([]);
    setMissingFields([]);
    setMappingError(null);
    clearCurrentRoute();
  }

  const applyUploadResponse = (result: CSVUploadResponse) => {
    setEmployees(result.employees || []);
    setUploadMeta({ totalRows: result.total_rows, status: result.status });
    setAvailableColumns(result.columns || []);
    setMissingFields(result.missing_fields || []);
    setMapping({
      id_col: result.detected?.id_col || '',
      name_col: result.detected?.name_col || '',
      lat_col: result.detected?.lat_col || '',
      lng_col: result.detected?.lng_col || '',
    });
    setMappingRequired(result.status === 'mapping_required');
  };

  const handleFileSelected = async (file: File) => {
    const lowerName = file.name.toLowerCase();
    const allowedExtensions = ['.csv', '.xlsx', '.xls'];
    if (!allowedExtensions.some((extension) => lowerName.endsWith(extension))) {
      setUploadError('Please upload a CSV or Excel file (.xls, .xlsx).');
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const result = await uploadCSV(file);
      applyUploadResponse(result);
      toast({
        title: result.status === 'mapping_required' ? 'Mapping required' : 'Upload complete',
        description:
          result.status === 'mapping_required'
            ? 'Please map required columns to continue.'
            : `Loaded ${result.employees.length} employees from ${result.total_rows} rows.`,
      });
    } catch (uploadError) {
      const message = uploadError instanceof Error ? uploadError.message : 'Upload failed';
      setUploadError(message);
      toast({ title: 'Upload failed', description: message, variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  const handleResetAndReupload = () => {
    resetAllOnNewUpload();
    setFileInputKey(Date.now());
  };

  const handleSaveMapping = async () => {
    if (!mapping.id_col || !mapping.name_col || !mapping.lat_col || !mapping.lng_col) {
      setMappingError('Please select all required columns.');
      return;
    }

    setMappingSaving(true);
    setMappingError(null);
    try {
      const result = await setCsvMapping(mapping);
      applyUploadResponse(result);
      setMappingRequired(false);
      toast({ title: 'Mapping saved', description: 'You can now select an employee.' });
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : 'Mapping failed';
      setMappingError(message);
      toast({ title: 'Mapping failed', description: message, variant: 'destructive' });
    } finally {
      setMappingSaving(false);
    }
  };

  const handleConfirmEmployee = async () => {
    if (!selectedEmployeeId) return;
    const employee = employees.find((entry) => entry.employee_id === selectedEmployeeId);
    if (!employee) return;

    setConfirmedEmployee(employee);
    setSummary(null);
    setIndexedLocations([]);
    setSelectedBatchIndex('0');
    setOptimizeResult(null);
    clearCurrentRoute();
    await loadEmployeeData(employee.employee_id);
  };

  const loadEmployeeData = async (employeeId: string) => {
    setLoading(true);
    setError('');
    setSummary(null);
    setIndexedLocations([]);
    setSelectedBatchIndex('0');

    try {
      const [summaryData, locationsData] = await Promise.all([
        getCsvEmployeeSummary(employeeId),
        getCsvEmployeeLocations(employeeId, roundTrip),
      ]);
      setSummary(summaryData);
      setIndexedLocations(normalizeCsvLocations(locationsData.locations || []));
    } catch (loadError) {
      const message = loadError instanceof Error ? loadError.message : 'Failed to load employee data';
      setError(message);
      toast({ title: 'Failed to load employee data', description: message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleOptimize = async () => {
    if (!confirmedEmployee) return;
    if (!selectedBatch || selectedBatch.length < 2) {
      setError('Select a batch with at least 2 valid locations.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const batchNumber = Number(selectedBatchIndex) + 1;
      const result = await optimizeFromCSV(
        confirmedEmployee.employee_id,
        roundTrip,
        selectedBatch.map((location) => location.index),
        batchNumber
      );
      setOptimizeResult(result);
      setRouteResult({ ...result, provider: 'ola' }, result.optimized_locations);

      addToHistory({
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        employee_id: result.employee_id,
        employee_name: result.employee_name,
        stops_count: result.optimized_locations.length,
        optimized_sequence: result.optimized_locations.map(([lat, lng]) => `(${lat},${lng})`).join(' -> '),
        google_maps_url: result.google_maps_url || '',
        missing_summary: result.missing_summary || { missing_count: 0, examples: [] },
        optimized_locations: result.optimized_locations,
        provider: 'ola',
        distance: result.total_distance_km,
        time: result.total_time_minutes,
      });

      toast({
        title: 'Route optimized',
        description: `Optimized batch ${batchNumber} with ${result.optimized_locations.length} stops.`,
      });
    } catch (optimizeError) {
      const message = optimizeError instanceof Error ? optimizeError.message : 'Optimization failed';
      setError(message);
      toast({ title: 'Optimization failed', description: message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="space-y-4"
    >
      <FileUploader
        uploading={uploading}
        error={uploadError}
        fileInputKey={fileInputKey}
        hasData={employees.length > 0 || !!uploadMeta}
        onResetAndReupload={handleResetAndReupload}
        onFileSelected={handleFileSelected}
      />

      {mappingRequired && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Mapping required</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {mappingError && (
              <Alert variant="destructive">
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>{mappingError}</AlertDescription>
              </Alert>
            )}
            {missingFields.length > 0 && (
              <Alert>
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>Missing required columns: {missingFields.join(', ')}</AlertDescription>
              </Alert>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Select value={mapping.id_col} onValueChange={(value) => setMapping((prev) => ({ ...prev, id_col: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Employee ID column" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {availableColumns.map((column) => (
                    <SelectItem key={`id-${column}`} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={mapping.name_col} onValueChange={(value) => setMapping((prev) => ({ ...prev, name_col: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Employee name column" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {availableColumns.map((column) => (
                    <SelectItem key={`name-${column}`} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={mapping.lat_col} onValueChange={(value) => setMapping((prev) => ({ ...prev, lat_col: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Latitude column" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {availableColumns.map((column) => (
                    <SelectItem key={`lat-${column}`} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={mapping.lng_col} onValueChange={(value) => setMapping((prev) => ({ ...prev, lng_col: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Longitude column" />
                </SelectTrigger>
                <SelectContent className="bg-popover">
                  {availableColumns.map((column) => (
                    <SelectItem key={`lng-${column}`} value={column}>
                      {column}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSaveMapping} disabled={mappingSaving} className="w-full">
              {mappingSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving mapping...
                </>
              ) : (
                'Save mapping'
              )}
            </Button>
          </CardContent>
        </Card>
      )}

      {!mappingRequired && employees.length > 0 && !confirmedEmployee && (
        <EmployeeSelector
          employees={employees}
          selectedEmployeeId={selectedEmployeeId}
          onChange={setSelectedEmployeeId}
          onConfirm={handleConfirmEmployee}
        />
      )}

      {confirmedEmployee && !mappingRequired && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                3
              </span>
              Select stops and optimize
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="bg-success/10 border-success/20">
              <Check className="w-4 h-4 text-success" />
              <AlertDescription className="text-success">
                Employee confirmed: <strong>{confirmedEmployee.employee_name}</strong> ({confirmedEmployee.employee_id})
              </AlertDescription>
            </Alert>
            <Button
              variant="outline"
              onClick={() => {
                setConfirmedEmployee(null);
                setSelectedEmployeeId('');
                setSummary(null);
                setIndexedLocations([]);
                setSelectedBatchIndex('0');
                setOptimizeResult(null);
                setError('');
                clearCurrentRoute();
              }}
            >
              Change employee
            </Button>

            {loading && <p className="text-sm text-muted-foreground">Loading employee locations...</p>}
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {typeof summary?.valid_count === 'number' && (
              <Alert>
                <Check className="w-4 h-4" />
                <AlertDescription>{summary.valid_count} valid locations available for optimization.</AlertDescription>
              </Alert>
            )}
            {(summary?.missing_summary?.missing_count ?? 0) > 0 && (
              <Alert>
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>{summary?.missing_summary?.missing_count} rows were ignored due to missing coordinates.</AlertDescription>
              </Alert>
            )}

            {batches.length > 0 && (
              <div className="space-y-2">
                <Select
                  value={selectedBatchIndex}
                  onValueChange={(value) => {
                    setSelectedBatchIndex(value);
                    setOptimizeResult(null);
                    clearCurrentRoute();
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a batch" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover">
                    {batches.map((batch, index) => {
                      const first = batch[0]?.index ?? 0;
                      const last = batch[batch.length - 1]?.index ?? first;

                      return (
                        <SelectItem key={`batch-${index}`} value={String(index)}>
                          {formatBatchLabel(index + 1, first + 1, last + 1)} ({batch.length} stops)
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Only the selected batch will be sent for optimization.
                </p>
              </div>
            )}

            <div className="space-y-2">
              <OptimizeButton
                disabled={!canOptimize || loading}
                optimizing={loading}
                optimized={!!optimizeResult}
                selectedCount={selectedBatch?.length || Math.min(validCount, maxSelectable)}
                onClick={handleOptimize}
              />
              <p className="text-sm text-muted-foreground text-center">
                Max stops allowed: 10 (round trip: 9)
              </p>
              {validCount < 2 && (
                <p className="text-sm text-muted-foreground text-center">
                  At least 2 valid points are required to optimize.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {(optimizeResult?.trimmed ?? 0) > 0 && (
        <Alert>
          <AlertCircle className="w-4 h-4" />
          <AlertDescription>{optimizeResult.trimmed} points were trimmed by backend limits.</AlertDescription>
        </Alert>
      )}

      {optimizeResult && (
        <ResultPanelGoogle
          result={optimizeResult}
          title="Ola route result"
          helperText="Distance and time come from Ola. Google Maps is used only to open the route."
        />
      )}
    </motion.div>
  );
}
