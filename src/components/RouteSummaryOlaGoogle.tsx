// import { motion } from 'framer-motion';
// import {
//   MapPin,
//   Download,
//   AlertTriangle,
//   ChevronDown,
//   Clock,
//   Route,
// } from 'lucide-react';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Alert, AlertDescription } from '@/components/ui/alert';
// import {
//   Accordion,
//   AccordionContent,
//   AccordionItem,
//   AccordionTrigger,
// } from '@/components/ui/accordion';
// import { useRouteStore } from '@/store/routeStore';

// export function RouteSummaryOlaGoogle() {
//   const {
//     routeResult,
//     optimizedLocations,
//     lastMissingSummary,
//     employeeId,
//     employeeName,
//     showDetails,
//   } = useRouteStore();

//   if (!routeResult || optimizedLocations.length === 0) return null;

//   const uniqueOptimizedLocations = optimizedLocations.filter(
//     (point, idx, arr) =>
//       idx === 0 || point[0] !== arr[idx - 1][0] || point[1] !== arr[idx - 1][1]
//   );

//   const rawResult =
//     routeResult.raw_result && typeof routeResult.raw_result === 'object'
//       ? (routeResult.raw_result as {
//           routes?: Array<{
//             legs?: Array<{
//               distance?: number;
//               duration?: number;
//               start_address?: string;
//               end_address?: string;
//               readable_distance?: string;
//               readable_duration?: string;
//               steps?: Array<{
//                 instructions: string;
//                 distance?: number;
//                 duration?: number;
//                 readable_distance?: string;
//                 readable_duration?: string;
//               }>;
//             }>;
//             waypoint_order?: number[];
//           }>;
//         })
//       : null;
//   const route = rawResult?.routes?.[0];
//   const legs = route?.legs || [];

//   const totalDistance = legs.reduce((sum, leg) => sum + (leg.distance || 0), 0);
//   const totalDuration = legs.reduce((sum, leg) => sum + (leg.duration || 0), 0);
//   const totalDistanceKm =
//     typeof routeResult.total_distance_km === 'number'
//       ? routeResult.total_distance_km
//       : totalDistance / 1000;
//   const totalDurationMinutes =
//     typeof routeResult.total_time_minutes === 'number'
//       ? routeResult.total_time_minutes
//       : totalDuration / 60;

//   const providerLabel =
//     routeResult.provider === 'google'
//       ? 'Google Maps'
//       : routeResult.provider === 'ola'
//       ? 'Ola Maps'
//       : routeResult.google_maps_url
//       ? 'Google Maps'
//       : 'Ola Maps';
//   const providerNote =
//     providerLabel === 'Google Maps'
//       ? 'Open in Google Maps for navigation.'
//       : 'Navigation preview will be added next.';

//   const handleDownloadSummary = () => {
//     const csv = [
//       'timestamp,employee_id,employee_name,stops_count,optimized_sequence',
//       [
//         new Date().toISOString().replace('T', ' ').slice(0, 19),
//         employeeId,
//         employeeName,
//         uniqueOptimizedLocations.length,
//         `"${uniqueOptimizedLocations.map(([lat, lng]) => `(${lat},${lng})`).join(' -> ')}"`,
//       ].join(','),
//     ].join('\n');

//     const blob = new Blob([csv], { type: 'text/csv' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = 'route_summary.csv';
//     a.click();
//     URL.revokeObjectURL(url);
//   };

//   return (
//     <motion.div
//       initial={{ opacity: 0, y: 10 }}
//       animate={{ opacity: 1, y: 0 }}
//       className="space-y-4"
//     >
//       <Card className="border-success/30 bg-success/5">
//         <CardHeader className="pb-3">
//           <CardTitle className="flex items-center gap-2 text-lg text-success">
//             <Route className="w-5 h-5" />
//             Route Summary & Actions
//           </CardTitle>
//         </CardHeader>
//         <CardContent>
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//             {/* Optimized Order */}
//             <div className="lg:col-span-2 space-y-4">
//               <div>
//                 <h4 className="font-medium mb-2 flex items-center gap-2">
//                   <MapPin className="w-4 h-4 text-primary" />
//                   Optimized Visit Order
//                 </h4>
//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
//                   {uniqueOptimizedLocations.map(([lat, lng], idx) => (
//                     <div
//                       key={idx}
//                       className="flex items-center gap-2 p-2 bg-background rounded-md text-sm"
//                     >
//                       <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold shrink-0">
//                         {idx + 1}
//                       </span>
//                       <span className="text-muted-foreground truncate">
//                         ({lat.toFixed(5)}, {lng.toFixed(5)})
//                       </span>
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               {/* Totals */}
//               {totalDistanceKm > 0 && (
//                 <div className="flex gap-6 pt-2">
//                   <div className="flex items-center gap-2">
//                     <Route className="w-4 h-4 text-muted-foreground" />
//                     <span className="text-sm">
//                       <strong>{totalDistanceKm.toFixed(2)}</strong> km
//                     </span>
//                   </div>
//                   <div className="flex items-center gap-2">
//                     <Clock className="w-4 h-4 text-muted-foreground" />
//                     <span className="text-sm">
//                       <strong>{totalDurationMinutes.toFixed(1)}</strong> mins
//                     </span>
//                   </div>
//                 </div>
//               )}

//               {/* Missing Summary */}
//               {lastMissingSummary && lastMissingSummary.missing_count > 0 && (
//                 <Alert className="bg-warning/10 border-warning/30">
//                   <AlertTriangle className="w-4 h-4 text-warning" />
//                   <AlertDescription className="text-warning-foreground">
//                     Ignored <strong>{lastMissingSummary.missing_count}</strong> locations
//                     due to missing/invalid coordinates.
//                   </AlertDescription>
//                 </Alert>
//               )}
//               {lastMissingSummary &&
//                 lastMissingSummary.examples &&
//                 lastMissingSummary.examples.length > 0 && (
//                   <Accordion type="single" collapsible>
//                     <AccordionItem value="missing">
//                       <AccordionTrigger className="text-sm">
//                         <ChevronDown className="w-4 h-4 mr-2" />
//                         View missing row examples
//                       </AccordionTrigger>
//                       <AccordionContent>
//                         <div className="text-xs bg-muted p-3 rounded-md overflow-x-auto">
//                           <pre>{JSON.stringify(lastMissingSummary.examples, null, 2)}</pre>
//                         </div>
//                       </AccordionContent>
//                     </AccordionItem>
//                   </Accordion>
//                 )}
//             </div>

//             {/* Actions */}
//             <div className="space-y-3">
//               <p className="text-sm text-muted-foreground">
//                 Route optimized using {providerLabel}. {providerNote}
//               </p>
//               <Button
//                 variant="outline"
//                 className="w-full"
//                 onClick={handleDownloadSummary}
//               >
//                 <Download className="w-4 h-4 mr-2" />
//                 Download Summary (CSV)
//               </Button>
//             </div>
//           </div>
//         </CardContent>
//       </Card>

//       {/* Route Details */}
//       {showDetails && route && (
//         <Card>
//           <CardHeader className="pb-3">
//             <CardTitle className="text-lg">ðŸ” Turn-by-Turn Navigation</CardTitle>
//           </CardHeader>
//           <CardContent className="space-y-6">
//             {legs.map((leg, legIndex) => (
//               <div key={legIndex} className="space-y-3">
//                 <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
//                   <div>
//                     <p className="font-medium">ðŸš— Leg {legIndex + 1}</p>
//                     <p className="text-sm text-muted-foreground">
//                       {leg.start_address || `Point ${legIndex + 1}`} â†’{' '}
//                       {leg.end_address || `Point ${legIndex + 2}`}
//                     </p>
//                   </div>
//                   <div className="text-right text-sm">
//                     <p>{leg.readable_distance || `${((leg.distance || 0) / 1000).toFixed(2)} km`}</p>
//                     <p className="text-muted-foreground">
//                       {leg.readable_duration || `${((leg.duration || 0) / 60).toFixed(1)} min`}
//                     </p>
//                   </div>
//                 </div>

//                 {leg.steps && leg.steps.length > 0 && (
//                   <div className="pl-4 border-l-2 border-muted space-y-2">
//                     {leg.steps.map((step, stepIndex) => (
//                       <div
//                         key={stepIndex}
//                         className="flex items-start gap-3 text-sm"
//                       >
//                         <span className="text-muted-foreground shrink-0">
//                           {stepIndex + 1}.
//                         </span>
//                         <div className="flex-1">
//                           <p
//                             dangerouslySetInnerHTML={{ __html: step.instructions }}
//                           />
//                           <p className="text-xs text-muted-foreground mt-0.5">
//                             {step.readable_distance || `${((step.distance || 0) / 1000).toFixed(2)} km`},{' '}
//                             {step.readable_duration || `${((step.duration || 0) / 60).toFixed(1)} min`}
//                           </p>
//                         </div>
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </div>
//             ))}
//           </CardContent>
//         </Card>
//       )}
//     </motion.div>
//   );
// }

import { motion } from 'framer-motion';
import {
  MapPin,
  Download,
  AlertTriangle,
  ChevronDown,
  Clock,
  Route,
  Navigation,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { useRouteStore } from '@/store/routeStore';

export function RouteSummaryOlaGoogle() {
  const {
    routeResult,
    optimizedLocations,
    lastMissingSummary,
    employeeId,
    employeeName,
    showDetails,
  } = useRouteStore();

  if (!routeResult || optimizedLocations.length === 0) return null;

  const uniqueOptimizedLocations = optimizedLocations.filter(
    (point, idx, arr) =>
      idx === 0 || point[0] !== arr[idx - 1][0] || point[1] !== arr[idx - 1][1]
  );

  const rawResult =
    routeResult.raw_result && typeof routeResult.raw_result === 'object'
      ? (routeResult.raw_result as {
          routes?: Array<{
            legs?: Array<{
              distance?: number;
              duration?: number;
              start_address?: string;
              end_address?: string;
              readable_distance?: string;
              readable_duration?: string;
              steps?: Array<{
                instructions: string;
                distance?: number;
                duration?: number;
                readable_distance?: string;
                readable_duration?: string;
              }>;
            }>;
            waypoint_order?: number[];
          }>;
        })
      : null;

  const route = rawResult?.routes?.[0];
  const legs = route?.legs || [];

  const totalDistance = legs.reduce((sum, leg) => sum + (leg.distance || 0), 0);
  const totalDuration = legs.reduce((sum, leg) => sum + (leg.duration || 0), 0);
  const totalDistanceKm =
    typeof routeResult.total_distance_km === 'number'
      ? routeResult.total_distance_km
      : totalDistance / 1000;
  const totalDurationMinutes =
    typeof routeResult.total_time_minutes === 'number'
      ? routeResult.total_time_minutes
      : totalDuration / 60;

  const handleDownloadSummary = () => {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  const timestamp = `${dd}-${mm}-${yyyy} ${hh}:${min}`;

  const empId = employeeId || routeResult.employee_id || '';
  const empName = employeeName || routeResult.employee_name || '';
  const mapsUrl = routeResult.google_maps_url || '';

  const csv = [
    'timestamp,employee_id,employee_name,stops_count,optimized_sequence,google_maps_url',
    [
      timestamp,
      empId,
      empName,
      uniqueOptimizedLocations.length,
      `"${uniqueOptimizedLocations.map(([lat, lng]) => `(${lat},${lng})`).join(' -> ')}"`,
      `"${mapsUrl}"`,
    ].join(','),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'route_summary.csv';
  a.click();
  URL.revokeObjectURL(url);
};

  // const handleOpenGoogleMaps = () => {
  //   if (routeResult.google_maps_url) {
  //     window.open(routeResult.google_maps_url, '_blank');
  //   }
  // };

  const handleOpenGoogleMaps = () => {
  if (!routeResult.google_maps_url) return;
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  if (isMobile) {
    const intentUrl = `intent://${routeResult.google_maps_url.replace('https://', '')}#Intent;scheme=https;package=com.google.android.apps.maps;end`;
    window.location.href = intentUrl;
  } else {
    window.open(routeResult.google_maps_url, '_blank');
  }
};

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <Card className="border-success/30 bg-success/5">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg text-success">
            <Route className="w-5 h-5" />
            Route Summary & Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Left: Optimized Order + stats + missing */}
            <div className="lg:col-span-2 space-y-4">
              <div>
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  Optimized Visit Order
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                  {uniqueOptimizedLocations.map(([lat, lng], idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 p-2 bg-background rounded-md text-sm"
                    >
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <span className="text-muted-foreground truncate font-mono text-xs">
                        ({lat.toFixed(5)}, {lng.toFixed(5)})
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Distance & time */}
              {totalDistanceKm > 0 && (
                <div className="flex gap-6 pt-2">
                  <div className="flex items-center gap-2">
                    <Route className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">
                      <strong>{totalDistanceKm.toFixed(2)}</strong> km
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">
                      <strong>{totalDurationMinutes.toFixed(1)}</strong> mins
                    </span>
                  </div>
                </div>
              )}

              {/* Missing locations warning */}
              {lastMissingSummary && lastMissingSummary.missing_count > 0 && (
                <Alert className="bg-warning/10 border-warning/30">
                  <AlertTriangle className="w-4 h-4 text-warning" />
                  <AlertDescription className="text-warning-foreground">
                    Ignored <strong>{lastMissingSummary.missing_count}</strong> locations
                    due to missing/invalid coordinates.
                  </AlertDescription>
                </Alert>
              )}

              {/* Missing examples accordion */}
              {lastMissingSummary &&
                lastMissingSummary.examples &&
                lastMissingSummary.examples.length > 0 && (
                  <Accordion type="single" collapsible>
                    <AccordionItem value="missing">
                      <AccordionTrigger className="text-sm">
                        <ChevronDown className="w-4 h-4 mr-2" />
                        View missing row examples
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="text-xs bg-muted p-3 rounded-md overflow-x-auto">
                          <pre>{JSON.stringify(lastMissingSummary.examples, null, 2)}</pre>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                )}
            </div>

            {/* Right: Navigate + Download */}
            <div className="space-y-3">
              <h4 className="font-medium flex items-center gap-2">
                <Navigation className="w-4 h-4 text-primary" />
                Navigate
              </h4>

              {/* Google Maps — primary blue button */}
              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={handleOpenGoogleMaps}
                disabled={!routeResult.google_maps_url}
              >
                <Navigation className="w-4 h-4 mr-2" />
                Open Navigation in Google Maps
              </Button>

              {/* Download CSV — secondary outline button */}
              <Button
                variant="outline"
                className="w-full"
                onClick={handleDownloadSummary}
              >
                <Download className="w-4 h-4 mr-2" />
                Download Summary (CSV)
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Turn-by-turn details (optional, only if showDetails + route data) */}
      {showDetails && route && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Route className="w-5 h-5" />
              Turn-by-Turn Navigation
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {legs.map((leg, legIndex) => (
              <div key={legIndex} className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="font-medium">Leg {legIndex + 1}</p>
                    <p className="text-sm text-muted-foreground">
                      {leg.start_address || `Point ${legIndex + 1}`} {' -> '}
                      {leg.end_address || `Point ${legIndex + 2}`}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <p>{leg.readable_distance || `${((leg.distance || 0) / 1000).toFixed(2)} km`}</p>
                    <p className="text-muted-foreground">
                      {leg.readable_duration || `${((leg.duration || 0) / 60).toFixed(1)} min`}
                    </p>
                  </div>
                </div>
                {leg.steps && leg.steps.length > 0 && (
                  <div className="pl-4 border-l-2 border-muted space-y-2">
                    {leg.steps.map((step, stepIndex) => (
                      <div key={stepIndex} className="flex items-start gap-3 text-sm">
                        <span className="text-muted-foreground shrink-0">{stepIndex + 1}.</span>
                        <div className="flex-1">
                          <p dangerouslySetInnerHTML={{ __html: step.instructions }} />
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {step.readable_distance || `${((step.distance || 0) / 1000).toFixed(2)} km`},{' '}
                            {step.readable_duration || `${((step.duration || 0) / 60).toFixed(1)} min`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}

