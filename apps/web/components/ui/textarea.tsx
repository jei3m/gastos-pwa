import * as React from 'react';

import { cn } from '@/lib/utils';

function Textarea({
  className,
  readOnly,
  ...props
}: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      readOnly={readOnly}
      className={cn(
        'border-input placeholder:text-muted-foreground aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 flex field-sizing-content min-h-16 w-full rounded-lg border-2 border-black bg-white px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none disabled:cursor-not-allowed disabled:opacity-50 text-md',
        className,
        readOnly &&
          'bg-gray-50 border-dashed border-gray-300 disabled:cursor-default disabled:opacity-100'
      )}
      {...props}
    />
  );
}

export { Textarea };
