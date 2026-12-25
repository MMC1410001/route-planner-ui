import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  MapPinPlus,
  Table,
  MapIcon,
  Trash2,
  Plus,
  Check,
  Loader2,
  X,
  RotateCcw,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { useRouteStore, type LocationInputMode } from '@/store/routeStore';
import { optimizeManual } from '@/lib/api';
import { createBatches, formatBatchLabel } from '@/lib/batches';
import { useToast } from '@/hooks/use-toast';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet marker icons
type LeafletDefaultIconPrototype = {
  _getIconUrl?: unknown;
};
delete (L.Icon.Default.prototype as LeafletDefaultIconPrototype)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function MapClickHandler() {
  const { addLocationMap, lastMapClick, setLastMapClick, locationsMap } = useRouteStore();

  useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng;
      const newClick: [number, number] = [lat, lng];
      if (!lastMapClick || lastMapClick[0] !== lat || lastMapClick[1] !== lng) {
        addLocationMap(lat, lng);
        setLastMapClick(newClick);
      }
    },
  });

  return null;
}

export function ManualWorkflow() {
  const MAX_LOCATIONS_ONE_WAY = 10;
  const MAX_LOCATIONS_ROUND_TRIP = 9;
  const { toast } = useToast();
  const [empIdInput, setEmpIdInput] = useState('');
  const [empNameInput, setEmpNameInput] = useState('');
  const [latInput, setLatInput] = useState('');
  const [lngInput, setLngInput] = useState('');
  const [optimizing, setOptimizing] = useState(false);
  const [selectedBatchIndex, setSelectedBatchIndex] = useState('0');

  const {
    employeeConfirmed,
    employeeId,
    employeeName,
    confirmEmployee,
    resetEmployee,
    locationInputMode,
    setLocationInputMode,
    locationsForm,
    locationsTable,
    locationsMap,
    addLocationForm,
    removeLocationForm,
    clearLocationsForm,
    setLocationsTable,
    clearLocationsTable,
    clearLocationsMap,
    clearCurrentRoute,
    roundTrip,
    setRouteResult,
    routeResult,
    addToHistory,
  } = useRouteStore();
  const maxLocationsByTrip = roundTrip ? MAX_LOCATIONS_ROUND_TRIP : MAX_LOCATIONS_ONE_WAY;

  // Table editing state
  const [tableRows, setTableRows] = useState<{ lat: string; lng: string }[]>([
    { lat: '', lng: '' },
  ]);

  useEffect(() => {
    if (locationsTable.length > 0) {
      setTableRows(locationsTable.map(([lat, lng]) => ({ lat: String(lat), lng: String(lng) })));
    }
  }, [locationsTable]);

  const handleConfirmEmployee = () => {
    if (!empIdInput.trim() || !empNameInput.trim()) {
      toast({
        title: 'Missing information',
        description: 'Please enter both Employee ID and Name',
        variant: 'destructive',
      });
      return;
    }
    confirmEmployee(empIdInput.trim(), empNameInput.trim());
  };

  const handleChangeEmployee = () => {
    resetEmployee();
    setEmpIdInput('');
    setEmpNameInput('');
    setLatInput('');
    setLngInput('');
    setSelectedBatchIndex('0');
    clearLocationsForm();
    clearLocationsTable();
    clearLocationsMap();
    setTableRows([{ lat: '', lng: '' }]);
  };

  const handleAddFormLocation = () => {
    const lat = parseFloat(latInput);
    const lng = parseFloat(lngInput);
    if (isNaN(lat) || isNaN(lng)) {
      toast({
        title: 'Invalid coordinates',
        description: 'Please enter valid numeric values',
        variant: 'destructive',
      });
      return;
    }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      toast({
        title: 'Out of range',
        description: 'Latitude must be -90 to 90, Longitude -180 to 180',
        variant: 'destructive',
      });
      return;
    }
    addLocationForm(lat, lng);
    setSelectedBatchIndex('0');
    setLatInput('');
    setLngInput('');
  };

  const handleTableRowChange = (index: number, field: 'lat' | 'lng', value: string) => {
    const newRows = [...tableRows];
    newRows[index][field] = value;
    setTableRows(newRows);

    // Parse and save valid rows
    const validLocations: [number, number][] = [];
    for (const row of newRows) {
      const lat = parseFloat(row.lat);
      const lng = parseFloat(row.lng);
      if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        validLocations.push([lat, lng]);
      }
    }
    setLocationsTable(validLocations);
    setSelectedBatchIndex('0');
  };

  const handleAddTableRow = () => {
    setTableRows([...tableRows, { lat: '', lng: '' }]);
  };

  const handleRemoveTableRow = (index: number) => {
    const newRows = tableRows.filter((_, i) => i !== index);
    setTableRows(newRows.length === 0 ? [{ lat: '', lng: '' }] : newRows);
    setSelectedBatchIndex('0');
  };

  const getActiveLocations = (): [number, number][] => {
    switch (locationInputMode) {
      case 'form':
        return locationsForm;
      case 'table':
        return locationsTable;
      case 'map':
        return locationsMap;
      default:
        return [];
    }
  };

  const handleOptimize = async () => {
    const locations = getActiveLocations();
    const batches = createBatches(locations, roundTrip);
    const batchNumber = Number(selectedBatchIndex) + 1;
    const selectedBatch = batches[Number(selectedBatchIndex)] || batches[0];

    if (!selectedBatch || selectedBatch.length < 2) {
      toast({
        title: 'Not enough locations',
        description: 'Please select a batch with at least 2 locations',
        variant: 'destructive',
      });
      return;
    }

    setOptimizing(true);
    try {
      const result = await optimizeManual(
        employeeId,
        employeeName,
        selectedBatch,
        roundTrip,
        batchNumber
      );
      setRouteResult({ ...result, provider: 'ola' }, result.optimized_locations);

      addToHistory({
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        employee_id: result.employee_id,
        employee_name: result.employee_name,
        stops_count: result.optimized_locations.length,
        optimized_sequence: result.optimized_locations
          .map(([lat, lng]) => `(${lat},${lng})`)
          .join(' -> '),
        google_maps_url: result.google_maps_url || '',
        missing_summary: { missing_count: 0, examples: [] },
        optimized_locations: result.optimized_locations,
        provider: 'ola',
        distance: result.total_distance_km,
        time: result.total_time_minutes,
      });

      toast({
        title: 'Route optimized!',
        description: `Optimized batch ${batchNumber} with ${result.optimized_locations.length} stops`,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Optimization failed';
      toast({
        title: 'Optimization failed',
        description: message,
        variant: 'destructive',
      });
    } finally {
      setOptimizing(false);
    }
  };

  const activeLocations = getActiveLocations();
  const activeBatches = createBatches(activeLocations, roundTrip);
  const selectedBatch = activeBatches[Number(selectedBatchIndex)] || activeBatches[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="space-y-4"
    >
      {/* Employee Entry */}
      {!employeeConfirmed && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="w-5 h-5 text-primary" />
              Enter Employee Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="emp-id">Employee ID</Label>
                <Input
                  id="emp-id"
                  value={empIdInput}
                  onChange={(e) => setEmpIdInput(e.target.value)}
                  placeholder="E.g., EMP001"
                />
              </div>
              <div>
                <Label htmlFor="emp-name">Employee Name</Label>
                <Input
                  id="emp-name"
                  value={empNameInput}
                  onChange={(e) => setEmpNameInput(e.target.value)}
                  placeholder="E.g., John Doe"
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleConfirmEmployee} className="w-full">
                  <Check className="w-4 h-4 mr-2" />
                  Confirm
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Locations */}
      {employeeConfirmed && (
        <>
          <Alert className="bg-success/10 border-success/20">
            <Check className="w-4 h-4 text-success" />
            <AlertDescription className="text-success">
              Employee confirmed: <strong>{employeeName}</strong> (ID: {employeeId})
            </AlertDescription>
          </Alert>

          <Button variant="outline" size="sm" onClick={handleChangeEmployee} className="w-full">
            <RotateCcw className="w-4 h-4 mr-2" />
            Change employee
          </Button>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  2
                </span>
                Add Locations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs
                value={locationInputMode}
                onValueChange={(v) => setLocationInputMode(v as LocationInputMode)}
              >
                <TabsList className="grid grid-cols-3 mb-4">
                  <TabsTrigger value="form" className="flex items-center gap-2">
                    <MapPinPlus className="w-4 h-4" />
                    <span className="hidden sm:inline">Form</span>
                  </TabsTrigger>
                  <TabsTrigger value="table" className="flex items-center gap-2">
                    <Table className="w-4 h-4" />
                    <span className="hidden sm:inline">Table</span>
                  </TabsTrigger>
                  <TabsTrigger value="map" className="flex items-center gap-2">
                    <MapIcon className="w-4 h-4" />
                    <span className="hidden sm:inline">Map</span>
                  </TabsTrigger>
                </TabsList>

                {/* Form Input */}
                <TabsContent value="form" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="lat">Latitude</Label>
                      <Input
                        id="lat"
                        type="number"
                        step="any"
                        value={latInput}
                        onChange={(e) => setLatInput(e.target.value)}
                        placeholder="E.g., 19.0760"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lng">Longitude</Label>
                      <Input
                        id="lng"
                        type="number"
                        step="any"
                        value={lngInput}
                        onChange={(e) => setLngInput(e.target.value)}
                        placeholder="E.g., 72.8777"
                      />
                    </div>
                    <div className="flex items-end">
                      <Button onClick={handleAddFormLocation} className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Add
                      </Button>
                    </div>
                  </div>

                  {locationsForm.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Current Locations ({locationsForm.length})</Label>
                      <Button
                        variant="outline"
                        size="sm"
                          onClick={() => {
                            clearLocationsForm();
                            setSelectedBatchIndex('0');
                          }}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Clear All
                        </Button>
                      </div>
                      <div className="max-h-48 overflow-y-auto space-y-1">
                        {locationsForm.map(([lat, lng], idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between p-2 bg-muted rounded-md text-sm"
                          >
                            <span>
                              {idx + 1}. ({lat.toFixed(6)}, {lng.toFixed(6)})
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => removeLocationForm(idx)}
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </TabsContent>

                {/* Table Input */}
                <TabsContent value="table" className="space-y-4">
                  <div className="space-y-2">
                    {tableRows.map((row, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                        <span className="col-span-1 text-sm text-muted-foreground">
                          {idx + 1}.
                        </span>
                        <Input
                          className="col-span-5"
                          placeholder="Latitude"
                          value={row.lat}
                          onChange={(e) =>
                            handleTableRowChange(idx, 'lat', e.target.value)
                          }
                        />
                        <Input
                          className="col-span-5"
                          placeholder="Longitude"
                          value={row.lng}
                          onChange={(e) =>
                            handleTableRowChange(idx, 'lng', e.target.value)
                          }
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="col-span-1"
                          onClick={() => handleRemoveTableRow(idx)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleAddTableRow}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Row
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setTableRows([{ lat: '', lng: '' }]);
                          clearLocationsTable();
                          setSelectedBatchIndex('0');
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Clear All
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                {/* Map Input */}
                <TabsContent value="map" className="space-y-4">
                  <div className="h-80 rounded-lg overflow-hidden border">
                    <MapContainer
                      center={
                        locationsMap.length > 0
                          ? [locationsMap[locationsMap.length - 1][0], locationsMap[locationsMap.length - 1][1]]
                          : [19.076, 72.8777]
                      }
                      zoom={11}
                      className="h-full w-full"
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <MapClickHandler />
                      {locationsMap.map(([lat, lng], idx) => (
                        <Marker key={idx} position={[lat, lng]} />
                      ))}
                    </MapContainer>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Click on the map to add locations. Added: {locationsMap.length}
                  </p>
                  {locationsMap.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        clearLocationsMap();
                        setSelectedBatchIndex('0');
                      }}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Clear All Map Points
                    </Button>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Optimize Button */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                  3
                </span>
                Optimize Route
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {activeBatches.length > 0 && (
                <div className="space-y-2">
                  <Select
                    value={selectedBatchIndex}
                    onValueChange={(value) => {
                      setSelectedBatchIndex(value);
                      clearCurrentRoute();
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a batch" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      {activeBatches.map((batch, index) => {
                        const start = index * maxLocationsByTrip + 1;
                        const end = start + batch.length - 1;

                        return (
                          <SelectItem key={`manual-batch-${index}`} value={String(index)}>
                            {formatBatchLabel(index + 1, start, end)} ({batch.length} stops)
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
              <Button
                onClick={handleOptimize}
                disabled={!selectedBatch || selectedBatch.length < 2 || optimizing || !!routeResult}
                className="w-full"
                size="lg"
              >
                {optimizing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Optimizing...
                  </>
                ) : routeResult ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Route Optimized
                  </>
                ) : (
                  `Optimize Batch ${Number(selectedBatchIndex) + 1} (${selectedBatch?.length || 0} locations)`
                )}
              </Button>
              <p className="text-sm text-muted-foreground mt-2 text-center">
                Batch size: {maxLocationsByTrip}
                {roundTrip ? ' locations for round trip' : ' locations'}.
                Total locations: {activeLocations.length}
              </p>
              {(!selectedBatch || selectedBatch.length < 2) && (
                <p className="text-sm text-muted-foreground mt-2 text-center">
                  Add or select at least 2 locations to optimize
                </p>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </motion.div>
  );
}
