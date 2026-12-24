import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { accountsQueryOptions } from '@/features/accounts/accounts.tq.options';
import { groupAccountsByType } from '@/features/accounts/accounts.helpers';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import {
  TypographyH3,
  TypographyH4,
} from '@/components/custom/typography';
import PulseLoader from '@/components/custom/pulse-loader';
import { Link, useNavigate } from 'react-router';
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import {
  ChevronLeft,
  Plus,
  Search,
  SearchX,
  Wallet,
  X,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { HighlightMatch } from '@/components/accounts/highlight-match';

export default function SettingsAccountsPage() {
  const isMobile = useIsMobile();
  const { data: accounts, isPending: isAccountsLoading } =
    useQuery(accountsQueryOptions());
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredAccounts = (accounts ?? []).filter(
    (account) =>
      account.name.toLowerCase().includes(normalizedQuery)
  );
  const groups = groupAccountsByType(filteredAccounts);

  return (
    <main
      className={cn(
        'flex flex-col space-y-4 md:space-y-6 overflow-y-auto px-3 pt-3 md:pt-4',
        isMobile ? 'h-screen pb-32' : 'pb-4'
      )}
    >
      <section className="flex flex-col space-y-2 md:space-y-4">
        <div className="flex justify-between items-center gap-3">
          <Button
            onClick={() => navigate(-1)}
            variant="default"
            size="icon"
            className="rounded-full"
          >
            <ChevronLeft className="size-6" />
          </Button>
          <TypographyH3 className="font-bold">
            Accounts
          </TypographyH3>
          <Button
            onClick={() => navigate('/accounts/add')}
            variant="default"
            size="icon"
            className="rounded-full"
          >
            <Plus className="size-6" />
          </Button>
        </div>
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={22}
          />
          <Input
            placeholder="Search by account name..."
            value={searchQuery}
            onChange={(event) =>
              setSearchQuery(event.target.value)
            }
            className="pl-10 h-12 md:h-12 rounded-xl"
          />
          {searchQuery && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
              className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-gray-600"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </section>

      <section className="space-y-3 md:space-y-4">
        {isAccountsLoading ? (
          <PulseLoader />
        ) : accounts && accounts.length > 0 ? (
          filteredAccounts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
              <div className="rounded-full bg-muted p-4 text-muted-foreground">
                <SearchX size={40} strokeWidth={1.5} />
              </div>
              <TypographyH4 className="text-gray-400 font-semibold text-center">
                No accounts found
              </TypographyH4>
              <p className="text-gray-500 text-sm text-center">
                Nothing matches “{searchQuery.trim()}”.
              </p>
            </div>
          ) : (
            <Accordion
              multiple
              defaultValue={groups.map(
                (group) => group.type
              )}
              className="grid gap-4 md:gap-6"
            >
              {groups.map((group) => (
                <AccordionItem
                  key={group.type}
                  value={group.type}
                  className="border-0 border-b-0"
                >
                  <AccordionTrigger className="py-0 hover:no-underline">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-md font-semibold">
                        {group.type}
                      </span>
                      <span className="text-md font-semibold text-muted-foreground">
                        · {group.count}
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-2 pb-0">
                    <div className="grid grid-cols-2 gap-2 md:gap-4">
                      {group.accounts.map((account) => (
                        <Link
                          to={`/accounts/${account.id}`}
                          key={account.id}
                        >
                          <Card className="h-full border-2 transition-shadow hover:shadow-md">
                            <CardHeader>
                              <div className="flex flex-row items-center justify-between gap-2">
                                <div className="truncate text-md md:text-lg font-bold md:text-xl">
                                  <HighlightMatch
                                    text={account.name}
                                    query={normalizedQuery}
                                  />
                                </div>
                                <div className="shrink-0 text-sm sm:text-md text-gray-600 font-normal">
                                  {account.type}
                                </div>
                              </div>
                            </CardHeader>
                            <Separator className="-mt-2" />
                            <CardContent className="text-sm sm:text-md md:text-lg space-y-2 truncate text-muted-foreground">
                              {account.description}
                            </CardContent>
                          </Card>
                        </Link>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <div className="rounded-full bg-muted p-4 text-muted-foreground">
              <Wallet size={40} strokeWidth={1.5} />
            </div>
            <div className="space-y-1">
              <TypographyH4 className="font-semibold">
                No accounts yet
              </TypographyH4>
              <p className="text-sm text-muted-foreground">
                Create an account to start tracking your
                finances.
              </p>
            </div>
            <Link to="/accounts/add">
              <Button>
                <Plus /> New Account
              </Button>
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
