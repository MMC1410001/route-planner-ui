import { UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Employee } from '@/lib/api';

interface EmployeeSelectorProps {
  employees: Employee[];
  selectedEmployeeId: string;
  onChange: (value: string) => void;
  onConfirm: () => void;
}

export function EmployeeSelector({
  employees,
  selectedEmployeeId,
  onChange,
  onConfirm,
}: EmployeeSelectorProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold">
            2
          </span>
          Select Employee
        </CardTitle>
      </CardHeader>
      <CardContent className="flex gap-3">
        <Select value={selectedEmployeeId} onValueChange={onChange}>
          <SelectTrigger className="flex-1">
            <SelectValue placeholder="Select an employee..." />
          </SelectTrigger>
          <SelectContent className="bg-popover">
            {employees.map((employee) => (
              <SelectItem key={employee.employee_id} value={employee.employee_id}>
                {employee.employee_name} ({employee.employee_id})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={onConfirm} disabled={!selectedEmployeeId}>
          <UserCheck className="w-4 h-4 mr-2" />
          Confirm
        </Button>
      </CardContent>
    </Card>
  );
}
