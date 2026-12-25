import { motion } from 'framer-motion';
import { Upload, User, FileSpreadsheet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useRouteStore, type WorkflowMode } from '@/store/routeStore';

export function WorkflowSelector() {
  const { workflowMode, setWorkflowMode } = useRouteStore();

  const workflows: { value: WorkflowMode; label: string; description: string; icon: typeof Upload }[] = [
    {
      value: 'csv',
      label: 'Upload CSV',
      description: 'Auto-detect locations per employee from CSV file',
      icon: FileSpreadsheet,
    },
    {
      value: 'manual',
      label: 'Manual Entry',
      description: 'Enter employee info and add locations manually',
      icon: User,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
    >
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
              1
            </span>
            Choose Workflow
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={workflowMode}
            onValueChange={(v) => setWorkflowMode(v as WorkflowMode)}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {workflows.map((workflow) => {
              const Icon = workflow.icon;
              const isSelected = workflowMode === workflow.value;
              return (
                <Label
                  key={workflow.value}
                  htmlFor={workflow.value}
                  className={`relative flex items-start gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50 hover:bg-muted/50'
                  }`}
                >
                  <RadioGroupItem
                    value={workflow.value}
                    id={workflow.value}
                    className="mt-0.5"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className="w-4 h-4 text-primary" />
                      <span className="font-medium">{workflow.label}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {workflow.description}
                    </p>
                  </div>
                </Label>
              );
            })}
          </RadioGroup>
        </CardContent>
      </Card>
    </motion.div>
  );
}
