/* eslint-disable @typescript-eslint/no-explicit-any */

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { importStatements } from '@/services/statements.service';
import { Check, HardDriveUpload, LoaderCircle, X } from 'lucide-react';
import { Dispatch, SetStateAction, useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';

interface IImportStatementsModal {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  type: 'PORTAO3' | 'SIMPLE_ACCOUNT';
  fetchData: () => void;
}

interface UploadFile {
  file: File;
  progress: number;
  status: 'waiting' | 'uploading' | 'success' | 'error';
  errorMessage?: string;
}

export const ImportStatementsModal = ({
  open,
  setOpen,
  type,
  fetchData,
}: IImportStatementsModal) => {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [allowDuplicates, setAllowDuplicates] = useState<boolean>(false);
  const [isImporting, setIsImporting] = useState<boolean>(false);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const newFiles: UploadFile[] = [];

      acceptedFiles.forEach((file) => {
        const isDuplicate = files.some((pf) => pf.file.name === file.name);
        if (isDuplicate) {
          toast.error(`O arquivo "${file.name}" já foi adicionado!`);
        } else {
          newFiles.push({
            file,
            progress: 0,
            status: 'waiting',
          });
        }
      });

      if (newFiles.length === 0) return;

      setFiles((prev) => [...prev, ...newFiles]);

      for (const fileItem of newFiles) {
        startFileUpload(fileItem);
      }
    },
    [files]
  );

  const startFileUpload = async (fileItem: UploadFile) => {
    if (
      fileItem.file.size > 100 * 1024 * 1024 ||
      (!fileItem.file.name.endsWith('.csv') &&
        !fileItem.file.name.endsWith('.xlsx') &&
        !fileItem.file.name.endsWith('.ofx') &&
        !fileItem.file.name.endsWith('.ofc'))
    ) {
      setFiles((prev) =>
        prev.map((f) =>
          f.file === fileItem.file
            ? {
                ...f,
                status: 'error',
                progress: 100,
                errorMessage:
                  f.file.size > 100 * 1024 * 1024
                    ? 'Arquivo maior que 100MB'
                    : 'Formato inválido',
              }
            : f
        )
      );
      return;
    }

    setFiles((prev) =>
      prev.map((f) =>
        f.file === fileItem.file
          ? { ...f, status: 'uploading', progress: 0 }
          : f
      )
    );

    const step = () => {
      setFiles((prev) =>
        prev.map((f) => {
          if (f.file === fileItem.file && f.status === 'uploading') {
            let nextProgress = Math.min(f.progress + Math.random() * 20, 100);
            if (nextProgress >= 100) {
              nextProgress = 100;
              return { ...f, progress: 100, status: 'success' };
            }
            return { ...f, progress: nextProgress };
          }
          return f;
        })
      );

      const current = files.find((f) => f.file === fileItem.file);
      if (!current || current.status !== 'success') {
        setTimeout(step, 200); // chama de novo até completar
      }
    };

    step();
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
    onDropRejected: (rejectedFiles) => {
      rejectedFiles.forEach((fileRejection) => {
        fileRejection.errors.forEach((err) => {
          if (err.code === 'file-invalid-type') {
            toast.error(
              `Formato inválido: ${fileRejection.file.name}. Só .csv e .xlsx são permitidos`
            );
          } else if (err.code === 'file-too-large') {
            toast.error(
              `Arquivo muito grande: ${fileRejection.file.name}. Máximo 100MB`
            );
          } else {
            toast.error(
              `Erro no arquivo ${fileRejection.file.name}: ${err.message}`
            );
          }
        });
      });
    },
    accept: {
      // CSV
      'text/csv': ['.csv'],
      // Excel
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
        '.xlsx',
      ],
      // OFX (Open Financial Exchange)
      'application/x-ofx': ['.ofx'],
      'application/xml': ['.ofx'],
      'text/xml': ['.ofx'],
      // OFC (Open Financial Connectivity)
      'application/vnd.openfinancial.ofc': ['.ofc'],
      // Fallback
      'application/octet-stream': ['.ofx', '.ofc'],
    },
  });

  const importFiles = async () => {
    if (files.length === 0) return;

    setIsImporting(true);

    const toastId = toast.loading('Importando arquivos...');

    try {
      const validFiles = files
        .filter((f) => f.status === 'waiting' || f.status === 'success')
        .map((f) => f.file);

      if (validFiles.length === 0) {
        toast.warning('Nenhum arquivo válido para importar');
        return;
      }

      await importStatements({ files: validFiles, type, allowDuplicates });

      toast.success('Arquivos importados com sucesso!');

      setFiles([]);
      setAllowDuplicates(false);
      fetchData();
      setOpen(false);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Erro ao importar arquivos');
    } finally {
      toast.dismiss(toastId);
      setIsImporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="text-slate-700 w-full mx-auto my-6 rounded-xl shadow-lg px-4 sm:px-6">
        <DialogHeader>
          <DialogTitle>Importar Extratos</DialogTitle>
        </DialogHeader>

        <div
          {...getRootProps()}
          className={`border rounded-xl border-dashed py-6 w-full transition-all ${
            isDragActive
              ? 'border-purple-600 bg-purple-100 scale-105'
              : 'border-purple-500 bg-purple-50'
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col gap-3 items-center justify-center text-center py-3 text-sm text-purple-500 cursor-pointer">
            <HardDriveUpload className="size-9" />
            <div>
              <p>
                {isDragActive
                  ? 'Solte os arquivos aqui...'
                  : 'Arraste e solte os arquivos aqui ou clique para selecionar arquivos'}
              </p>
              <p>Formatos: .csv, .xlsx, .ofx e .ofc de no máximo 100MB</p>
            </div>
          </div>
        </div>

        {files.length > 0 && (
          <div className="flex flex-col gap-3 mt-3 w-full max-w-full">
            {files.map((f, idx) => (
              <div key={idx} className="flex flex-col gap-1 w-full max-w-full">
                <div className="flex justify-between items-center w-full max-w-full">
                  <p
                    className="truncate flex-1 min-w-0 text-sm max-w-[60%]"
                    title={f.file.name}
                  >
                    {f.file.name}
                  </p>
                  <div className="flex items-center gap-2 text-xs">
                    {f.status === 'uploading' && (
                      <>
                        Importando
                        <LoaderCircle className="size-3 animate-spin" />
                      </>
                    )}
                    {f.status === 'success' && (
                      <span className="flex items-center gap-1">
                        Importado com sucesso
                        <Check className="size-3 text-green-600" />
                      </span>
                    )}
                    {f.status === 'error' && (
                      <span className="flex items-center gap-1 ">
                        {f.errorMessage || 'Falhou'}
                        <X className="size-3 text-rose-500" />
                      </span>
                    )}
                  </div>
                </div>
                <div className="w-full rounded-full bg-slate-100 h-1 relative">
                  <div
                    className={`absolute rounded-full top-0 left-0 h-1 transition-all ${
                      f.status === 'error' ? 'bg-rose-500' : 'bg-purple-500'
                    }`}
                    style={{ width: `${f.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        <DialogFooter className="mt-4 w-full flex flex-col sm:justify-between sm:flex-row gap-2 sm:gap-3">
          <div className="flex items-center space-x-2">
            <Switch
              id="allow-duplicate"
              checked={allowDuplicates}
              onCheckedChange={setAllowDuplicates}
            />
            <Label htmlFor="allow-duplicate">Permitir duplicados</Label>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-2">
            <Button
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 w-full sm:w-auto cursor-pointer"
              onClick={() => {
                setFiles([]);
                setOpen(false);
              }}
            >
              Cancelar
            </Button>
            <Button
              className="bg-purple-500 hover:bg-purple-600 w-full sm:w-auto flex justify-center items-center gap-1 cursor-pointer"
              onClick={importFiles}
              disabled={
                files.length === 0 ||
                files.some((f) => f.status === 'uploading') ||
                isImporting
              }
            >
              <Check />
              Importar
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
