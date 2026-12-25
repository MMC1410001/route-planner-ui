import { useRef, useState } from 'react';
import { AlertCircle, Loader2, Upload } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface FileUploaderProps {
  uploading: boolean;
  error: string | null;
  fileInputKey: number;
  hasData: boolean;
  onResetAndReupload: () => void;
  onFileSelected: (file: File) => void;
}

export function FileUploader({
  uploading,
  error,
  fileInputKey,
  hasData,
  onResetAndReupload,
  onFileSelected,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    const file = event.dataTransfer.files[0];
    if (file) {
      onFileSelected(file);
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    event.target.value = '';
  };

  const handleNewUploadClick = () => {
    onResetAndReupload();
    setTimeout(() => inputRef.current?.click(), 0);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Upload className="w-5 h-5 text-primary" />
          Upload CSV or Excel File
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          onDrop={handleDrop}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          className={`relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-lg transition-all cursor-pointer ${
            dragOver
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50 hover:bg-muted/50'
          } ${hasData ? 'hidden' : ''}`}
>
          <input
            key={fileInputKey}
            ref={inputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleInputChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={uploading}
          />
          {uploading ? (
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          ) : (
            <Upload className="w-10 h-10 text-muted-foreground mb-3" />
          )}
          <p className="text-sm font-medium">
            {uploading ? 'Uploading...' : 'Drop CSV/Excel file here or click to browse'}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Requires columns: Employee ID, Employee Name, Latitude, Longitude
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {hasData && (
          <Button variant="outline" onClick={handleNewUploadClick} disabled={uploading}>
            Upload new file
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
