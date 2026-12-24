import { useEffect, useMemo, useRef } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { TypographyH4 } from '@/components/custom/typography';
import { useAccount } from '@/context/account-context';
import PulseLoader from '@/components/custom/pulse-loader';
import TransactionCard from '@/components/transactions/transaction-card';
import TotalAmountSection from '@/components/transactions/total-amount-section';
import {
  useInfiniteQuery,
  useQuery,
} from '@tanstack/react-query';
import { transactionsInfiniteQueryOptions } from '@/features/transactions/transactions.tq.options';
import { accountByIDQueryOptions } from '@/features/accounts/accounts.tq.options';
import { toast } from '@/lib/toast';
import NoSelectedAccountDiv from '@/components/custom/no-selected-account-div';
import { useScrollState } from '@/hooks/use-scroll-state';
import { cn } from '@/lib/utils';
import useDebounce from '@/hooks/use-debounce';
import { Search, SearchX, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import useSessionStorage from '@/hooks/use-session-storage';
import { Button } from '@/components/ui/button';
import {
  ToggleGroup,
  ToggleGroupItem,
} from '@/components/ui/toggle-group';
import {
  transactionTypeFilters,
  type TransactionTypeFilter,
} from '@/lib/data';

export default function TransactionsPage() {
  const [searchFilter, setSearchFilter] = useSessionStorage(
    'transactions:search',
    ''
  );
  const [typeFilter, setTypeFilter] =
    useSessionStorage<TransactionTypeFilter>(
      'transactions:type',
      'all'
    );

  const debouncedSearchTerm = useDebounce(
    searchFilter,
    300
  );
  const isMobile = useIsMobile();
  const { selectedAccountID } = useAccount();
  const scrollRef = useRef<HTMLDivElement>(null);
  const isScrolled = useScrollState(
    scrollRef,
    20,
    isMobile
  );

  const {
    data: account,
    isPending: isAccountLoading,
    error: accountError,
  } = useQuery(accountByIDQueryOptions(selectedAccountID));

  const {
    data: transactionsData,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    isPending,
    error: transactionsError,
  } = useInfiniteQuery(
    transactionsInfiniteQueryOptions(
      selectedAccountID,
      debouncedSearchTerm,
      typeFilter
    )
  );

  const transactions = useMemo(() => {
    return transactionsData?.pages?.flatMap(
      (item) => item.data
    );
  }, [transactionsData]);

  useEffect(() => {
    if (isMobile) {
      const sr = scrollRef.current;
      if (!sr) return;

      const handleScroll = () => {
        if (isFetchingNextPage || !hasNextPage) return;

        const scrollPosition =
          sr.clientHeight + sr.scrollTop;
        const scrollHeight = sr.scrollHeight;
        const isBottomReached =
          scrollPosition + 1 >= scrollHeight;

        if (isBottomReached) {
          void fetchNextPage();
        }
      };
      sr.addEventListener('scroll', handleScroll);
      return () =>
        sr.removeEventListener('scroll', handleScroll);
    } else {
      const handleScroll = () => {
        if (isFetchingNextPage || !hasNextPage) return;

        const scrollPosition =
          window.scrollY + window.innerHeight;
        const scrollHeight =
          document.documentElement.scrollHeight;
        const isBottomReached =
          scrollPosition + 1 >= scrollHeight;

        if (isBottomReached) {
          void fetchNextPage();
        }
      };
      window.addEventListener('scroll', handleScroll);
      return () =>
        window.removeEventListener('scroll', handleScroll);
    }
  }, [
    isMobile,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  ]);

  useEffect(() => {
    if (accountError) {
      toast.error(
        accountError?.message ||
          'Failed to fetch account details'
      );
    }
    if (transactionsError) {
      toast.error(
        transactionsError?.message ||
          'Failed to fetch transactions'
      );
    }
  }, [accountError, transactionsError]);

  return (
    <main
      ref={scrollRef}
      className={cn(
        'flex flex-col space-y-4 md:space-y-6 overflow-y-auto',
        isMobile ? 'h-screen pb-29' : 'pb-4'
      )}
    >
      <TotalAmountSection
        isLoading={isAccountLoading}
        isScrolled={isScrolled}
        account={account ?? undefined}
        isMobile={isMobile}
      />

      <section
        className={cn(
          'flex flex-col space-y-4 md:space-y-6 px-3 mb-2',
          isScrolled && isMobile && 'mt-[120px]'
        )}
      >
        <div className="flex flex-col gap-2">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              size={22}
            />
            <Input
              placeholder="Search by note..."
              value={searchFilter}
              onChange={(e) =>
                setSearchFilter(e.target.value)
              }
              className="pl-10 h-12 md:h-12 rounded-xl"
            />
            {searchFilter && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setSearchFilter('')}
                className="absolute right-2 top-1/2 h-7 w-7 -translate-y-1/2 text-gray-600"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
          <ToggleGroup
            variant="outline"
            spacing={2}
            value={[typeFilter]}
            onValueChange={(value) =>
              setTypeFilter(
                transactionTypeFilters.find(
                  (type) => type.value === value[0]
                )?.value ?? 'all'
              )
            }
            className="w-full gap-2"
          >
            {transactionTypeFilters.map((type) => (
              <ToggleGroupItem
                key={type.value}
                value={type.value}
                className="h-10 flex-1 rounded-full"
              >
                {type.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {!selectedAccountID ? (
          <NoSelectedAccountDiv data="transactions" />
        ) : isAccountLoading || isPending ? (
          <PulseLoader />
        ) : (
          <>
            {transactions && transactions.length > 0 ? (
              <>
                <div className="grid gap-4 md:gap-6">
                  {transactions.map(
                    (transaction, index) => (
                      <TransactionCard
                        transaction={transaction}
                        isShared={Boolean(
                          account?.isShared
                        )}
                        key={index}
                      />
                    )
                  )}
                </div>
                {isFetchingNextPage && (
                  <PulseLoader className="mt-0" />
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <div className="rounded-full bg-muted p-4 text-muted-foreground">
                  <SearchX size={40} strokeWidth={1.5} />
                </div>
                <TypographyH4 className="text-gray-400 font-semibold text-center">
                  No transactions found
                </TypographyH4>
                <p className="text-gray-500 text-sm text-center">
                  {debouncedSearchTerm ||
                  typeFilter !== 'all'
                    ? `Nothing matches “${debouncedSearchTerm.trim()}”.`
                    : 'Start by adding your first transaction'}
                </p>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
