import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface ProviderToggleProps {
  provider: 'google' | 'ola';
  onChange: (provider: 'google' | 'ola') => void;
}

export function ProviderToggle({ provider, onChange }: ProviderToggleProps) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium">Routing Provider</Label>
      <RadioGroup
        value={provider}
        onValueChange={(value) => onChange(value as 'google' | 'ola')}
        className="flex flex-wrap gap-4"
      >
        <Label className="flex items-center gap-2 cursor-pointer">
          <RadioGroupItem value="google" id="provider-google" />
          Google
        </Label>
        <Label className="flex items-center gap-2 cursor-pointer">
          <RadioGroupItem value="ola" id="provider-ola" />
          Ola
        </Label>
      </RadioGroup>
    </div>
  );
}
