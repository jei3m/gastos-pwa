import {
  infiniteQueryOptions,
  queryOptions,
} from '@tanstack/react-query';
import type { TransactionTypeFilter } from '@/lib/data';
import {
  fetchTransactionByID,
  fetchTransactions,
  fetchTransactionsByCategory,
  fetchTransactionsCount,
} from './transactions.tq.functions';

export function transactionsInfiniteQueryOptions(
  selectedAccountID: string | null,
  searchTerm: string,
  transactionType: TransactionTypeFilter = 'all'
) {
  return infiniteQueryOptions({
    queryKey: [
      'transactions',
      selectedAccountID,
      searchTerm,
      transactionType,
    ],
    queryFn: ({ pageParam }) =>
      fetchTransactions(
        selectedAccountID,
        pageParam,
        searchTerm,
        transactionType
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      return lastPage.hasMore
        ? lastPage.currentPage + 1
        : undefined;
    },
    enabled: !!selectedAccountID,
    retry: false,
  });
}

export function transactionsByCategoryInfiniteQueryOptions(
  selectedAccountID: string | null,
  categoryID: string | null,
  dateStart?: string,
  dateEnd?: string
) {
  return infiniteQueryOptions({
    queryKey: [
      'transactions',
      selectedAccountID,
      categoryID,
      dateStart,
      dateEnd,
    ],
    queryFn: ({ pageParam }) =>
      fetchTransactionsByCategory(
        selectedAccountID,
        categoryID,
        pageParam,
        dateStart,
        dateEnd
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      return lastPage.hasMore
        ? lastPage.currentPage + 1
        : undefined;
    },
    enabled: !!selectedAccountID || !!categoryID,
    retry: false,
  });
}

export function transactionByIDQueryOptions(id: string) {
  return queryOptions({
    queryKey: ['transactions', `transaction-${id}`],
    queryFn: () => {
      return fetchTransactionByID(id);
    },
    enabled: !!id,
  });
}

export function transactionsCountQueryOptions(
  selectedAccountID: string
) {
  return queryOptions({
    queryKey: ['transactionsCount', selectedAccountID],
    queryFn: () => {
      return fetchTransactionsCount(selectedAccountID);
    },
    enabled: !!selectedAccountID,
  });
}
