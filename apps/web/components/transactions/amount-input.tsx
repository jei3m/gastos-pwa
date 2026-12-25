import { useState, type ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { AmountKeypad } from '@/components/transactions/amount-keypad';
import { evaluateAmount, formatAmount } from '@/lib/amount';
import { cn } from '@/lib/utils';

interface AmountInputProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'onChange' | 'onBlur' | 'type' | 'inputMode'
> {
  value: string;
  onChange: (value: string) => void;
  drawerTitle: string;
  onExpressionChange?: (expression: string) => void;
}

export function AmountInput({
  value,
  onChange,
  drawerTitle,
  onExpressionChange,
  ...props
}: AmountInputProps) {
  const [keypadOpen, setKeypadOpen] =
    useState<boolean>(false);
  const isReadonly = Boolean(
    props.readOnly || props.disabled
  );

  const commit = (current: string) => {
    if (isReadonly) return;
    const evaluated = evaluateAmount(current);
    if (evaluated === null) return;

    const expression = current.trim();
    const result = String(evaluated);
    if (expression === result) return;

    onExpressionChange?.(expression);
    onChange(result);
  };

  const handleKeypadOpenChange = (open: boolean) => {
    if (isReadonly && open) return;
    if (!open) commit(value);
    setKeypadOpen(open);
  };

  return (
    <>
      <Input
        required
        {...props}
        className={cn('caret-transparent', props.className)}
        value={value ? formatAmount(value, false) : ''}
        onChange={(event) => {
          onExpressionChange?.('');
          onChange(event.target.value);
        }}
        onBlur={() => {
          if (!isReadonly) commit(value);
        }}
        onKeyDown={(event) => {
          if (event.key === '=') {
            event.preventDefault();
            if (!isReadonly) commit(value);
          }
        }}
        onPointerDown={() => {
          if (isReadonly) return;
          setKeypadOpen(true);
        }}
        type="text"
        inputMode="none"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
      />
      <AmountKeypad
        open={keypadOpen && !isReadonly}
        onOpenChange={handleKeypadOpenChange}
        drawerTitle={drawerTitle}
        value={value}
        onChange={(next) => {
          onExpressionChange?.('');
          onChange(next);
        }}
        onEquals={() => commit(value)}
        disabled={isReadonly}
      />
    </>
  );
}
