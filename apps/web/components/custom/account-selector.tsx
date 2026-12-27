import { useState } from 'react';
import { useLocation } from 'react-router';
import { Loader } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAccount } from '@/context/account-context';
import type { Account } from '@/features/accounts/accounts.interface';
import { formatAmount } from '@/lib/amount';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

export default function AccountSelector() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const isMobile = useIsMobile();

  const {
    selectedAccountID,
    setSelectedAccountID,
    isAccountsLoading,
    accounts,
  } = useAccount();

  const filteredAccounts = accounts
    ? accounts.filter(
        (account) =>
          account.isDropdown === 1 ||
          account.id === selectedAccountID
      )
    : [];

  const selectedAccount = accounts?.find(
    (account) => account.id === selectedAccountID
  );

  const handleSelect = (id: string | null) => {
    if (typeof id === 'string') {
      setSelectedAccountID(id);
    }
    setOpen(false);
  };

  const disableSelect = [
    pathname.startsWith('/accounts/'),
    pathname.startsWith('/categories/'),
    pathname.startsWith('/transactions/') &&
      !pathname.startsWith('/transactions/add'),
  ].includes(true);

  const renderAccount = (
    account: Account,
    showAmountAndType: boolean = true
  ) => (
    <div className="flex min-w-0 flex-col items-start gap-0.5 text-left whitespace-normal">
      <span className="flex max-w-full items-center gap-1">
        <span
          className={cn(
            'truncate text-sm md:text-lg leading-tight ',
            showAmountAndType
              ? 'font-semibold'
              : 'font-normal'
          )}
        >
          {account.name}
        </span>
        {Boolean(account.isShared) && (
          <span className="shrink-0 text-xs md:text-sm font-medium text-foreground/60 ">
            (Shared)
          </span>
        )}
      </span>
      {showAmountAndType && (
        <span className="text-sm md:text-md leading-tight text-foreground/70">
          PHP {formatAmount(account.totalBalance, true)}
          {!isMobile && ` · ${account.type}`}
        </span>
      )}
    </div>
  );

  return (
    <Select
      open={open}
      onOpenChange={setOpen}
      disabled={disableSelect}
      onValueChange={handleSelect}
      value={selectedAccountID || ''}
    >
      <SelectTrigger
        className={cn(
          'bg-primary py-2 text-foreground',
          '*:data-[slot=select-value]:items-start *:data-[slot=select-value]:line-clamp-none',
          "[&_svg:not([class*='text-'])]:text-foreground/70",
          'h-auto data-[size=default]:h-auto',
          isMobile
            ? 'min-w-[120px] max-w-[160px]'
            : 'min-w-[120px] w-full'
        )}
      >
        <SelectValue placeholder="Accounts">
          {(value) => {
            if (!value) {
              return (
                <div className="flex">
                  <span
                    className={cn(
                      'truncate text-sm md:text-lg leading-tight '
                    )}
                  >
                    Accounts
                  </span>
                </div>
              );
            }
            if (selectedAccount) {
              return renderAccount(
                selectedAccount,
                isMobile ? false : true
              );
            }
            return null;
          }}
        </SelectValue>
      </SelectTrigger>

      <SelectContent className="max-sm:w-full max-sm:max-w-[160px]">
        <SelectGroup>
          {isAccountsLoading ? (
            <div className="flex flex-col justify-center items-center">
              <Loader className="mt-1 mb-1 h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              {filteredAccounts && (
                <>
                  {filteredAccounts.map((account) => (
                    <SelectItem
                      key={account.id}
                      value={account.id}
                    >
                      {renderAccount(account)}
                    </SelectItem>
                  ))}
                </>
              )}
            </>
          )}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
