import type { ElementType } from 'react';
import { Delete } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { useIsTouchDevice } from '@/hooks/use-touch';

interface AmountKeypadProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  drawerTitle: string;
  value: string;
  onChange: (value: string) => void;
  onEquals: () => void;
  disabled?: boolean;
}

const operatorMap: Record<string, string> = {
  '÷': '/',
  '×': '*',
  '−': '-',
};

const keys = [
  '÷',
  '7',
  '8',
  '9',
  '×',
  '4',
  '5',
  '6',
  '−',
  '1',
  '2',
  '3',
  '+',
  '.',
  '0',
  'backspace',
];

export function AmountKeypad({
  open,
  onOpenChange,
  drawerTitle,
  value,
  onChange,
  onEquals,
  disabled,
}: AmountKeypadProps) {
  const isTouchDevice = useIsTouchDevice();
  const handleKey = (key: string) => {
    if (key === 'backspace') {
      return onChange(value.slice(0, -1));
    }

    const char = operatorMap[key] ?? key;
    const isOperator = /^[+\-*/]$/.test(char);

    if (isOperator && /[+\-*/]$/.test(value)) {
      return onChange(value.slice(0, -1) + char);
    }

    onChange(value + char);
  };

  const body = (
    Header: ElementType,
    Title: ElementType
  ) => (
    <Header className="p-4 pb-0 text-center md:gap-0.5">
      <Title className="'text-lg leading-none font-semibold mb-1'">
        {drawerTitle}
      </Title>
      <div className="truncate text-3xl font-semibold tabular-nums">
        {value || '0'}
      </div>
    </Header>
  );

  const keypad = (
    <div className="grid grid-cols-4 gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      {keys.map((key) => (
        <Button
          key={key}
          type="button"
          variant="outline"
          disabled={disabled}
          aria-label={
            key === 'backspace' ? 'Backspace' : undefined
          }
          className="h-12 text-lg font-medium"
          onClick={() => handleKey(key)}
        >
          {key === 'backspace' ? (
            <Delete className="size-5" />
          ) : (
            key
          )}
        </Button>
      ))}
      <Button
        type="button"
        variant="outline"
        disabled={disabled}
        aria-label="Clear"
        className="col-span-2 h-12 text-lg font-medium"
        onClick={() => onChange('')}
      >
        C
      </Button>
      <Button
        type="button"
        disabled={disabled}
        aria-label="Equals"
        className="col-span-2 h-12 text-lg font-medium"
        onClick={() => {
          onEquals();
          onOpenChange(false);
        }}
      >
        =
      </Button>
    </div>
  );

  if (!isTouchDevice) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="gap-0 border-2 border-black p-0 sm:max-w-[500px]"
        >
          {body(DialogHeader, DialogTitle)}
          {keypad}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      showSwipeHandle
    >
      <DrawerContent className="mx-auto w-[calc(100%-1rem)] max-w-[500px] border-2 border-black">
        {body(DrawerHeader, DrawerTitle)}
        {keypad}
      </DrawerContent>
    </Drawer>
  );
}
