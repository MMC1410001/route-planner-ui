// import { useEffect, useState } from 'react';
// import { Clock, ExternalLink, History, MapPin, Route } from 'lucide-react';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { getHistory, type HistoryEntry } from '@/lib/api';

// export function HistoryPanel() {
//   const [history, setHistory] = useState<HistoryEntry[]>([]);
//   const [loading, setLoading] = useState(false);

//   const loadHistory = async () => {
//     setLoading(true);
//     try {
//       const data = await getHistory();
//       setHistory(data);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadHistory();
//   }, []);

//   return (
//     <Card>
//       <CardHeader className="pb-3">
//         <div className="flex items-center justify-between gap-2">
//           <CardTitle className="flex items-center gap-2 text-lg">
//             <History className="w-5 h-5 text-primary" />
//             History
//           </CardTitle>
//           <Button variant="outline" size="sm" onClick={loadHistory} disabled={loading}>
//             {loading ? 'Loading...' : 'Refresh'}
//           </Button>
//         </div>
//       </CardHeader>
//       <CardContent>
//         {history.length === 0 ? (
//           <p className="text-sm text-muted-foreground">No history entries yet.</p>
//         ) : (
//           <div className="space-y-3">
//             {history.map((item, index) => (
//               <div key={`${item.timestamp}-${index}`} className="rounded-lg border bg-muted/30 p-3 text-sm space-y-2">
//                 <div className="font-medium">{item.employee_name}</div>
//                 <div className="flex flex-wrap gap-3 text-muted-foreground">
//                   <span className="flex items-center gap-1">
//                     <Clock className="w-3 h-3" />
//                     {item.timestamp}
//                   </span>
//                   <span className="flex items-center gap-1">
//                     <MapPin className="w-3 h-3" />
//                     {item.stops_count} stops
//                   </span>
//                   {typeof item.distance === 'number' && (
//                     <span className="flex items-center gap-1">
//                       <Route className="w-3 h-3" />
//                       {item.distance.toFixed(2)} km
//                     </span>
//                   )}
//                   {typeof item.time === 'number' && <span>{item.time.toFixed(1)} min</span>}
//                   {item.provider && <span>Provider: {item.provider}</span>}
//                 </div>
//                 {item.google_maps_url && (
//                   <Button asChild variant="outline" size="sm">
//                     <a href={item.google_maps_url} target="_blank" rel="noopener noreferrer">
//                       <ExternalLink className="w-3 h-3 mr-1" />
//                       Open link
//                     </a>
//                   </Button>
//                 )}
//               </div>
//             ))}
//           </div>
//         )}
//       </CardContent>
//     </Card>
//   );
// }

import { useEffect, useState } from 'react';
import { Clock, Download, History, MapPin, Navigation, Trash2, TriangleAlert } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { clearHistory, deleteHistoryEntry, getHistory, getHistoryCSVUrl, type HistoryEntry } from '@/lib/api';

export function HistoryPanel() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await getHistory();
      setHistory(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDelete = async (index: number) => {
    await deleteHistoryEntry(index);
    await loadHistory();
  };

  // const handleNavigate = (url: string) => {
  //   const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  //   if (isMobile) {
  //     const appUrl = url.replace('https://www.google.com/maps', 'comgooglemaps://');
  //     window.location.href = appUrl;
  //     setTimeout(() => window.open(url, '_blank'), 2000);
  //   } else {
  //     window.open(url, '_blank');
  //   }
  // };

  const handleNavigate = (url: string) => {
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  
  if (isMobile) {
    // Force open in Google Maps app via intent (Android)
    const intentUrl = `intent://${url.replace('https://', '')}#Intent;scheme=https;package=com.google.android.apps.maps;end`;
    window.location.href = intentUrl;
  } else {
    window.open(url, '_blank');
  }
};

  const formatTimestamp = (ts: string) => {
    // If already in DD-MM-YYYY format, return as is
    if (/^\d{2}-\d{2}-\d{4}/.test(ts)) return ts;
    // Convert from YYYY-MM-DD HH:MM:SS to DD-MM-YYYY HH:MM
    const d = new Date(ts);
    if (isNaN(d.getTime())) return ts;
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${dd}-${mm}-${yyyy} ${hh}:${min}`;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <History className="w-5 h-5 text-primary" />
            Route History
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(getHistoryCSVUrl(), '_blank')}
          >
            <Download className="w-4 h-4 mr-2" />
            Download CSV
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading && <p className="text-sm text-muted-foreground">Loading...</p>}
        {!loading && history.length === 0 && (
          <p className="text-sm text-muted-foreground">No history entries yet.</p>
        )}
        {!loading && history.length > 0 && (
          <div className="space-y-3">
            {history.map((item, index) => (
              <div
                key={`${item.timestamp}-${index}`}
                className="rounded-lg border bg-background p-4 text-sm space-y-2"
              >
                {/* Row 1: Name + actions */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-semibold">{item.employee_name}</span>
                    {item.employee_id && (
                      <span className="text-muted-foreground ml-2">(ID: {item.employee_id})</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {item.google_maps_url && (
                      <Button
                        variant="outline"
                        size="icon"
                        className="w-8 h-8"
                        onClick={() => handleNavigate(item.google_maps_url!)}
                      >
                        <Navigation className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="icon"
                      className="w-8 h-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(index)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Row 2: timestamp, stops, ignored */}
                <div className="flex flex-wrap gap-3 text-muted-foreground text-xs">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTimestamp(item.timestamp)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {item.stops_count} stops
                  </span>
                  {(item.missing_count ?? 0) > 0 && (
                    <span className="flex items-center gap-1 text-warning">
                      <TriangleAlert className="w-3 h-3" />
                      {item.missing_count} ignored
                    </span>
                  )}
                </div>

                {/* Row 3: sequence preview */}
                {item.optimized_locations && item.optimized_locations.length > 0 && (
                  <p className="text-xs text-muted-foreground truncate">
                    {item.optimized_locations
                      .map(([lat, lng]) => `(${lat},${lng})`)
                      .join(' -> ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}