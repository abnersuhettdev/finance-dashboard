import { Card, CardContent, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Platform } from '@/types/platform';
import { useState } from 'react';

interface IPlatformCard {
  platform: Platform;
  updateRetentionStatus: (
    id: number,
    retentionActive?: boolean,
    daysAmount?: number,
    onlyBusinessDays?: boolean
  ) => void;
}

export const PlatformCard = ({
  platform,
  updateRetentionStatus,
}: IPlatformCard) => {
  const [daysInput, setDaysInput] = useState(String(platform.daysAmount || ''));

  const onlyNumbersRegex = /^[0-9]*$/;

  const handleDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (onlyNumbersRegex.test(value) || value === '') {
      setDaysInput(value);
    }
  };

  const handleDaysSave = () => {
    const daysValue = daysInput === '' ? 0 : parseInt(daysInput, 10);

    if (daysValue !== platform.daysAmount) {
      updateRetentionStatus(platform.id, undefined, daysValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleDaysSave();
    }
  };

  return (
    <Card className="group w-full border-slate-300 shadow-none p-4 gap-1 relative h-auto">
      <CardTitle className="text-base font-medium text-slate-700 flex justify-between">
        {platform.label}

        <div className="flex gap-2 items-center text-slate-500">
          <Switch
            checked={platform.retentionActive}
            onCheckedChange={(checked) =>
              updateRetentionStatus(platform.id, checked)
            }
          />
          <Label>Habilitar retenção de saldo</Label>
        </div>
      </CardTitle>

      {platform.retentionActive && (
        <CardContent
          className={`text-3xl flex flex-col gap-3 font-semibold text-slate-700 mt-3 p-0`}
        >
          <Label>Tempo de retenção (em dias)</Label>
          <Input
            className="bg-slate-50 border-slate-300 shadow-none text-slate-500"
            placeholder="0 dias"
            value={daysInput}
            onChange={handleDaysChange}
            onBlur={handleDaysSave}
            onKeyDown={handleKeyDown}
          />

          <div className="flex gap-2 items-center text-slate-500">
            <Switch
              checked={platform.onlyBusinessDays}
              onCheckedChange={(checked) =>
                updateRetentionStatus(
                  platform.id,
                  undefined,
                  undefined,
                  checked
                )
              }
            />
            <Label>Considerar apenas dias úteis</Label>
          </div>
        </CardContent>
      )}
    </Card>
  );
};
