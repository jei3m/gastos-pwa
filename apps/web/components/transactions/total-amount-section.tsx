import { formatAmount } from '@/lib/amount';
import { cn } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { AccountDetails } from '@/features/accounts/accounts.interface';
import { Link } from 'react-router';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useAccount } from '@/context/account-context';

interface TotalAmountSectionProps {
  isScrolled: boolean;
  isLoading: boolean;
  account?: AccountDetails;
  isMobile: boolean;
}

export default function TotalAmountSection({
  isScrolled,
  isLoading,
  account,
  isMobile,
}: TotalAmountSectionProps) {
  const [hideBalance, setHideBalance] = useLocalStorage(
    'hideBalance',
    false
  );
  const { selectedAccountID } = useAccount();

  return (
    <section
      className={cn(
        'transition-all ease-in-out',
        isScrolled && isMobile
          ? 'fixed w-full top-0 z-10'
          : 'pt-2 md:pt-4 px-3'
      )}
    >
      <Card
        className={cn(
          isScrolled && isMobile
            ? cn(
                '-mt-2',
                isMobile
                  ? 'border-0 rounded-none'
                  : 'border-2'
              )
            : 'border-2 mt-0'
        )}
      >
        <CardHeader>
          <div className="flex flex-rows items-center justify-between">
            <div className="text-xl md:text-2xl font-bold">
              {isLoading ? (
                <Skeleton className="h-4 md:h-6 w-[140px] bg-gray-300" />
              ) : (
                account?.name || 'N/A'
              )}
            </div>
            <div className="text-md md:text-lg text-gray-600 font-normal">
              {isLoading ? (
                <Skeleton className="h-4 md:h-6 w-[140px] bg-gray-300" />
              ) : (
                account?.type || 'N/A'
              )}
            </div>
          </div>
        </CardHeader>
        <Separator className="-mt-2" />
        <CardContent className="space-y-2">
          <div className="flex flex-col">
            <div className="flex flex-row items-center">
              <div className="text-gray-600 font-normal text-md md:text-lg">
                Remaining Balance
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setHideBalance(!hideBalance)}
                className="h-7 w-7 text-gray-600"
              >
                {hideBalance ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </Button>
            </div>
            {isLoading ? (
              <h1 className="text-2xl md:text-3xl font-extrabold flex">
                <Skeleton className="h-10 md:h-12 w-[50%] bg-gray-300" />
              </h1>
            ) : (
              <div className="text-2xl md:text-3xl font-extrabold">
                PHP{' '}
                {hideBalance
                  ? '********'
                  : formatAmount(
                      account?.totalBalance || 0,
                      false
                    )}
              </div>
            )}
          </div>
          {(!isMobile || !isScrolled) && (
            <div className="w-full flex flex-row justify-center space-x-2">
              <>
                {selectedAccountID ? (
                  <Link
                    to={`/transactions/add?type=income`}
                    className="w-full"
                  >
                    <Button className="w-full flex flex-row -space-x-1">
                      <ArrowDownLeft strokeWidth={3} />
                      <span>Income</span>
                    </Button>
                  </Link>
                ) : (
                  <Button
                    className="w-full flex flex-1 -space-x-1"
                    disabled={true}
                  >
                    <ArrowDownLeft strokeWidth={3} />
                    <span>Income</span>
                  </Button>
                )}

                {selectedAccountID ? (
                  <Link
                    to={`/transactions/add?type=expense`}
                    className="w-full"
                  >
                    <Button
                      variant="destructive"
                      className="w-full flex flex-row -space-x-1"
                    >
                      <ArrowUpRight strokeWidth={3} />
                      <span>Expense</span>
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant="destructive"
                    className="w-full flex flex-1 -space-x-1"
                    disabled={true}
                  >
                    <ArrowUpRight strokeWidth={3} />
                    <span>Expense</span>
                  </Button>
                )}
              </>
            </div>
          )}
        </CardContent>
      </Card>
      {isMobile && isScrolled && (
        <div className="w-full border-t-2 border-black" />
      )}
    </section>
  );
}
