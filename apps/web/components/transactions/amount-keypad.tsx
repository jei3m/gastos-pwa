import {
  useEffect,
  useEffectEvent,
  type ElementType,
} from 'react';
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

  const keyClass =
    'h-12 text-lg font-medium active:scale-95';

  const handleKey = (key: string) => {
    if (key === '=') {
      onEquals();
      onOpenChange(false);
      return;
    }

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

  const onKeyDown = useEffectEvent(
    (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey)
        return;

      const key =
        {
          '/': '÷',
          '*': '×',
          '-': '−',
          Enter: '=',
          Backspace: 'backspace',
        }[event.key] ??
        (/^[0-9.+]$/.test(event.key) ? event.key : null);
      if (!key) return;

      event.preventDefault();
      handleKey(key);
    }
  );

  useEffect(() => {
    if (!open || disabled) return;

    window.addEventListener('keydown', onKeyDown);
    return () =>
      window.removeEventListener('keydown', onKeyDown);
  }, [open, disabled]);

  const body = (
    Header: ElementType,
    Title: ElementType
  ) => (
    <Header className="p-4 pb-0 text-center md:gap-0.5 overflow-x-auto">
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
          className={keyClass}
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
        className={`${keyClass} col-span-2`}
        onClick={() => onChange('')}
      >
        C
      </Button>
      <Button
        type="button"
        disabled={disabled}
        aria-label="Equals"
        className={`${keyClass} col-span-2`}
        onClick={() => handleKey('=')}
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
