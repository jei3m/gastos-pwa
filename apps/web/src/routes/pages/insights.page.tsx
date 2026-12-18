import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router';
import { categoryTypes } from '@/lib/data';
import { useIsMobile } from '@/hooks/use-mobile';
import useSessionStorage from '@/hooks/use-session-storage';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { ArrowDown, ArrowUp, Inbox } from 'lucide-react';
import { TypographyH4 } from '@/components/custom/typography';
import { useAccount } from '@/context/account-context';
import DateSelectCard from '@/components/custom/date-select-card';
import PulseLoader from '@/components/custom/pulse-loader';
import { formatAmount } from '@/lib/amount';
import CategoryCard from '@/components/categories/category-card';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';
import { toast } from '@/lib/toast';
import NoSelectedAccountDiv from '@/components/custom/no-selected-account-div';
import { cn } from '@/lib/utils';
import { CategoryPieChart } from '@/components/categories/categories-pie-chart-card';
import { insightsQueryOptions } from '@/features/insights/insights.tq.options';
import type { InsightsData } from '@/features/insights/insights.interface';

export default function InsightsPage() {
  const [categoryType, setCategoryType] = useSessionStorage<
    'income' | 'expense'
  >('insights:category-type', 'expense');
  const { selectedAccountID } = useAccount();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const [dateStart, setDateStart] = useSessionStorage(
    'insights:date-start',
    ''
  );
  const [dateEnd, setDateEnd] = useSessionStorage(
    'insights:date-end',
    ''
  );
  const [period, setPeriod] = useSessionStorage(
    'insights:period',
    'weekly'
  );

  const handleDateRangeChange = (
    start: string,
    end: string
  ) => {
    setDateStart(start);
    setDateEnd(end);
    const params = new URLSearchParams();
    if (start) params.set('dateStart', start);
    if (end) params.set('dateEnd', end);
    void navigate(`/insights?${params.toString()}`);
  };

  const calculateBalance = () => {
    if (!totalIncome || !totalExpense) return '0.00';

    const total =
      Number(totalIncome) - Number(totalExpense);

    return total.toFixed(2);
  };

  const { data, isPending, error } = useQuery(
    insightsQueryOptions(
      categoryType,
      selectedAccountID,
      !!categoryType && !!selectedAccountID,
      dateStart,
      dateEnd
    )
  );

  const { categories, totalIncome, totalExpense } =
    useMemo(() => {
      const result = data as InsightsData[];
      return {
        categories: result?.[0]?.categories || [],
        totalIncome: result?.[0]?.totalIncome || '0.00',
        totalExpense: result?.[0]?.totalExpense || '0.00',
      };
    }, [data]);

  useEffect(() => {
    if (error) {
      toast.error(error.message);
    }
  }, [error]);

  return (
    <main
      className={cn(
        'flex flex-col space-y-4 md:space-y-6 overflow-y-auto',
        isMobile ? 'h-screen pb-29' : 'pb-4'
      )}
    >
      <DateSelectCard
        initialTab={period}
        initialDateStart={dateStart}
        initialDateEnd={dateEnd}
        onTabChange={setPeriod}
        onDateRangeChange={handleDateRangeChange}
        content={
          <>
            <div className="flex flex-col gap-2">
              <div className="flex flex-col">
                <div className="text-gray-600 font-normal text-md md:text-lg">
                  Computed Balance
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold">
                  {isPending ? (
                    <Skeleton className="h-[30px] w-[140px] bg-gray-300" />
                  ) : (
                    `PHP ${formatAmount(calculateBalance())}`
                  )}
                </h1>
              </div>
              <div className="w-full flex space-x-2">
                <div
                  className="
								bg-primary 
								w-[50%] flex flex-row
								justify-between items-center text-white
								border-2 rounded-xl h-16 container p-2"
                >
                  <div>
                    <ArrowDown size={32} />
                  </div>
                  <div className="text-right -space-y-1">
                    <div className="text-md md:text-lg">
                      Income
                    </div>
                    <div className="text-xl md:text-2xl font-bold">
                      {isPending ? (
                        <Skeleton className="h-[30px] w-[100px] bg-green-300" />
                      ) : (
                        `${totalIncome.toLocaleString()}`
                      )}
                    </div>
                  </div>
                </div>
                <div
                  className="
								bg-red-500
								w-[50%] flex flex-row
								justify-between items-center text-white
								border-2 rounded-xl h-16 container p-2"
                >
                  <div>
                    <ArrowUp size={32} />
                  </div>
                  <div className="text-right -space-y-1">
                    <div className="text-md md:text-lg">
                      Expense
                    </div>
                    <div className="text-xl md:text-2xl font-bold">
                      {isPending ? (
                        <Skeleton className="h-[30px] w-[100px] bg-red-300" />
                      ) : (
                        `${totalExpense.toLocaleString()}`
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        }
      />

      <section
        className={cn(
          'flex flex-col space-y-2 md:space-y-4 px-3'
        )}
      >
        <Tabs
          defaultValue="expense"
          value={categoryType}
          onValueChange={setCategoryType}
        >
          <div className="flex flex-row justify-between items-center w-full">
            <TabsList className="h-10 w-full border-black border-2 p-1">
              {categoryTypes.map((type, index) => (
                <TabsTrigger
                  value={type.toLowerCase()}
                  key={index}
                  className={cn(
                    type === 'Expense'
                      ? 'data-active:bg-red-400'
                      : 'data-active:bg-green-300',
                    'text-md'
                  )}
                >
                  {type}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </Tabs>
      </section>

      <section
        className={cn(
          'flex flex-col space-y-2 md:space-y-4 px-3'
        )}
      >
        {!selectedAccountID ? (
          <NoSelectedAccountDiv data="categories" />
        ) : isPending ? (
          <PulseLoader />
        ) : (
          <CategoryPieChart
            categories={categories}
            categoryType={categoryType}
            dateStart={dateStart}
            dateEnd={dateEnd}
          />
        )}
      </section>

      <section
        className={cn(
          'flex flex-col space-y-2 md:space-y-4 px-3 mb-2'
        )}
      >
        <TypographyH4>Categories</TypographyH4>
        {!selectedAccountID ? (
          <NoSelectedAccountDiv data="categories" />
        ) : isPending ? (
          <PulseLoader />
        ) : categories && categories.length > 0 ? (
          <div className="grid grid-cols-2 gap-2 md:gap-4">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                hideAmount={false}
                isEdit={false}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground">
            <div>
              <Inbox size={80} strokeWidth={1.5} />
            </div>
            <p className="text-sm text-center">
              No {categoryType} activity for this period
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
