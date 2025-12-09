/* eslint-disable @typescript-eslint/no-explicit-any */
import { MoneyInput } from '@/components/money-input';
import MultiSelect from '@/components/multiselect';
import { PercentualInput } from '@/components/percentual-input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { UniqueSelect } from '@/components/unique-select/unique-select';
import { createFee, getFeeById, updateFee } from '@/services/fees.service';
import { getPlatforms } from '@/services/platforms.service';
import { Platform } from '@/types/platform';
import { Check, Info, Plus } from 'lucide-react';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface IFeesModal {
  id?: number;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  fetchData: () => void;
}

export const FeesModal = ({ id, open, setOpen, fetchData }: IFeesModal) => {
  const types = [
    { id: 1, label: 'Fixo por venda', value: 'FIXED' },
    { id: 2, label: 'Porcentagem da venda', value: 'PERCENTAGE' },
  ];

  const [name, setName] = useState<string>('');
  const [offer, setOffer] = useState<string>('');
  const [type, setType] = useState<string>('FIXED');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [value, setValue] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [platforms, setPlatforms] = useState<
    {
      id: number;
      label: string;
      value: string;
    }[]
  >([]);

  const handleSubmit = () => {
    if (!name.trim()) {
      toast.error('O nome não pode estar vazio!');
      setIsLoading(false);
      return;
    }

    if (selectedPlatforms.length === 0) {
      toast.error('plataformas não podem estar vazias!');
      setIsLoading(false);
      return;
    }

    if (!type) {
      toast.error('O tipo não pode estar vazio!');
      setIsLoading(false);
      return;
    }

    if (!value || value === 0) {
      toast.error('O valor não pode estar vazio!');
      setIsLoading(false);
      return;
    }

    const fee = {
      name,
      type: type as 'FIXED' | 'PERCENTAGE',
      value,
      platforms: selectedPlatforms.map((p) => Number(p)),
      offer,
    };

    if (id) {
      update(id, fee);
    } else {
      create(fee);
    }

    setOpen(false);
    handleClear();
  };

  const create = async (fee: {
    name: string;
    type: 'FIXED' | 'PERCENTAGE';
    value: number;
    offer: string;
    platforms: number[];
  }) => {
    try {
      await createFee(fee);
      fetchData();
      toast.success('Taxa criada com sucesso!');
    } catch (err: any) {
      if (err?.message && typeof err.message === 'string') {
        toast.error(err.message);
      } else {
        toast.error('Erro ao criar taxa');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const update = async (
    id: number,
    fee: {
      name: string;
      type: 'FIXED' | 'PERCENTAGE';
      value: number;
      offer: string;
      platforms: number[];
    }
  ) => {
    try {
      await updateFee(id, fee);
      fetchData();
      toast.success('Taxa atualizada com sucesso!');
    } catch (err: any) {
      if (err?.message && typeof err.message === 'string') {
        toast.error(err.message);
      } else {
        toast.error('Erro ao atualizar taxa');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setName('');
    setValue(0);
    setOffer('');
    setType('');
    setSelectedPlatforms([]);
    setOpen(false);
  };

  const getPlatformsOptions = async () => {
    setIsLoading(true);

    try {
      const data = await getPlatforms();
      const platformsOptions = data.data.platforms.map((p: Platform) => {
        return { id: p.id, label: p.label, value: p.id.toString() };
      });

      setPlatforms(platformsOptions);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao buscar plataformas');
    } finally {
      setIsLoading(false);
    }
  };

  const getFee = async (id: number) => {
    setIsLoading(true);
    try {
      const data = await getFeeById(id);
      const fee = data.fee;

      const dataPlatforms = fee.platforms.map((c: Platform) => c.id.toString());
      setSelectedPlatforms(dataPlatforms);

      setName(fee.name);
      setValue(fee.value);
      setType(fee.type);
      setOffer(fee.offer);
    } catch (err) {
      toast.error('Erro ao buscar taxa');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      if (id) {
        getFee(id);
      }

      getPlatformsOptions();
    }
  }, [id, open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{id ? 'Editar Taxa' : 'Criar Taxa'}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <Label className="text-slate-500">Nome</Label>
          <Input
            className="bg-slate-50 border-slate-300 shadow-none text-slate-500"
            placeholder="Digite o nome da taxa..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label className="text-slate-500">Tipo</Label>
          <UniqueSelect
            options={types}
            placeholder="Selecione um tipo"
            value={type}
            onChange={setType}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label className="text-slate-500">Valor</Label>
          {type && type === 'PERCENTAGE' ? (
            <PercentualInput
              className="bg-slate-50 border-slate-300 shadow-none text-slate-700 font-medium"
              value={value}
              onChange={setValue}
            />
          ) : (
            <MoneyInput
              className="bg-slate-50 border-slate-300 shadow-none text-slate-700 font-medium pl-10!"
              value={value}
              onChange={setValue}
              allowNegative={false}
            />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1 text-slate-500">
            <Label>Plataformas</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="size-3" />
                </TooltipTrigger>
                <TooltipContent className="max-w-3xs text-center flex flex-col gap-1">
                  <p>
                    Aplica essa taxa apenas as vendas das plataformas
                    selecionadas.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>

          <MultiSelect
            className="border-slate-300 shadow-none text-slate-500"
            options={platforms}
            value={selectedPlatforms}
            onChange={setSelectedPlatforms}
            placeholder="Selecione as plataformas..."
            isLoading={isLoading}
          />
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1 text-slate-500">
            <Label>Oferta</Label>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="size-3" />
                </TooltipTrigger>
                <TooltipContent className="max-w-3xs text-center flex flex-col gap-1">
                  <p>
                    Insira o nome da oferta para que a taxa seja aplicada
                    somente a ela. Se deixar em branco, a taxa valerá para todas
                    as ofertas.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <Input
            className="bg-slate-50 border-slate-300 shadow-none text-slate-500"
            placeholder="Digite o nome da oferta..."
            value={offer}
            onChange={(e) => setOffer(e.target.value)}
          />
        </div>

        <DialogFooter>
          <Button
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 cursor-pointer"
            onClick={handleClear}
          >
            Descartar
          </Button>
          <Button
            className="bg-purple-500 hover:bg-purple-600 cursor-pointer"
            onClick={handleSubmit}
          >
            {id ? <Check /> : <Plus />}
            {id ? 'Salvar Alterações' : 'Criar Taxa'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
