import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { WorkflowSelector } from '@/components/WorkflowSelector';
import { CSVWorkflow } from '@/components/CSVWorkflow';
import { ManualWorkflow } from '@/components/ManualWorkflow';
import { RouteSummary } from '@/components/RouteSummary';
import { RouteHistory } from '@/components/RouteHistory';
import { useRouteStore } from '@/store/routeStore';
import { Toaster } from '@/components/ui/toaster';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

const Index = () => {
  const { workflowMode } = useRouteStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full">
      {/* Desktop Sidebar */}
      <div className="hidden md:block relative">
        <Sidebar />
      </div>

      {/* Mobile Menu Button and Sheet */}
      <div className="md:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button 
              size="icon" 
              variant="outline" 
              className="fixed top-4 left-4 z-50 bg-background shadow-md"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-[280px]">
            <Sidebar />
          </SheetContent>
        </Sheet>
      </div>
      
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6 md:p-8 space-y-6">
          {/* Header */}
          <div className="animate-fade-in pt-12 md:pt-0">
            <h1 className="text-3xl font-bold tracking-tight">
              Route Optimizer
            </h1>
            <p className="text-muted-foreground mt-1">
              Optimize delivery routes for your employees using AI-powered routing.
            </p>
          </div>

          {/* Workflow Selection */}
          <WorkflowSelector />

          {/* Workflow Content */}
          {workflowMode === 'csv' ? <CSVWorkflow /> : <ManualWorkflow />}

          {/* Route Summary (shown after optimization) */}
          <RouteSummary />

          {/* History */}
          <RouteHistory />
        </div>
      </main>
      
      <Toaster />
    </div>
  );
};

export default Index;
