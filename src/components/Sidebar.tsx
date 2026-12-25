import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Settings,
  RotateCcw,
  Trash2,
  History,
  FileSearch,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useRouteStore } from '@/store/routeStore';
import { checkApiHealth } from '@/lib/api';

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const {
    apiConnected,
    setApiConnected,
    roundTrip,
    setRoundTrip,
    showDetails,
    setShowDetails,
    showHistory,
    setShowHistory,
    clearHistory,
    clearCurrentRoute,
  } = useRouteStore();

  useEffect(() => {
    checkApiHealth().then(setApiConnected);
    const interval = setInterval(() => {
      checkApiHealth().then(setApiConnected);
    }, 30000);
    return () => clearInterval(interval);
  }, [setApiConnected]);

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 64 : 280 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="flex flex-col h-screen bg-sidebar text-sidebar-foreground border-r border-sidebar-border"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <MapPin className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg">Route Optimizer</span>
          </motion.div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center mx-auto">
            <MapPin className="w-4 h-4 text-primary-foreground" />
          </div>
        )}
      </div>

      {/* Collapse Toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-sidebar border border-sidebar-border shadow-md hover:bg-sidebar-accent z-10"
      >
        {collapsed ? (
          <ChevronRight className="w-3 h-3" />
        ) : (
          <ChevronLeft className="w-3 h-3" />
        )}
      </Button>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* API Status */}
        <div>
          {!collapsed && (
            <p className="text-xs uppercase tracking-wider text-sidebar-muted mb-3">
              Status
            </p>
          )}
          <div
            className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
              apiConnected ? 'bg-success/10' : 'bg-destructive/10'
            }`}
          >
            {apiConnected ? (
              <Check className="w-4 h-4 text-success shrink-0" />
            ) : (
              <X className="w-4 h-4 text-destructive shrink-0" />
            )}
            {!collapsed && (
              <span className="text-sm">
                {apiConnected ? 'API Connected' : 'API Disconnected'}
              </span>
            )}
          </div>
        </div>

        {!collapsed && (
          <>
            <Separator className="bg-sidebar-border" />

            {/* Settings */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Settings className="w-4 h-4 text-sidebar-muted" />
                <p className="text-xs uppercase tracking-wider text-sidebar-muted">
                  Settings
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="round-trip" className="text-sm cursor-pointer">
                    Round Trip
                  </Label>
                  <Switch
                    id="round-trip"
                    checked={roundTrip}
                    onCheckedChange={setRoundTrip}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-details" className="text-sm cursor-pointer flex items-center gap-2">
                    <FileSearch className="w-4 h-4" />
                    Route Details
                  </Label>
                  <Switch
                    id="show-details"
                    checked={showDetails}
                    onCheckedChange={setShowDetails}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="show-history" className="text-sm cursor-pointer flex items-center gap-2">
                    <History className="w-4 h-4" />
                    View History
                  </Label>
                  <Switch
                    id="show-history"
                    checked={showHistory}
                    onCheckedChange={setShowHistory}
                  />
                </div>
              </div>
            </div>

            <Separator className="bg-sidebar-border" />

            {/* Actions */}
            <div className="space-y-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={clearHistory}
                className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear History
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearCurrentRoute}
                className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Clear Current
              </Button>
            </div>
          </>
        )}

        {collapsed && (
          <div className="space-y-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={clearHistory}
              className="w-full hover:bg-sidebar-accent"
              title="Clear History"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={clearCurrentRoute}
              className="w-full hover:bg-sidebar-accent"
              title="Clear Current"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </motion.aside>
  );
}
