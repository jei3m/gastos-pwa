import { Link } from 'react-router';
import { useLocation } from 'react-router';
import { menuItems } from '@/lib/data';
import { cn } from '@/lib/utils';
import AccountSelector from '@/components/custom/account-selector';
import { Card } from '@/components/ui/card';
import { TypographyH3 } from './typography';

export default function StickySidebar() {
  const { pathname } = useLocation();

  return (
    <aside className="sticky top-4 hidden h-fit max-h-[calc(100svh-82px)] self-start overflow-y-auto md:block lg:w-full lg:max-w-[280px] lg:justify-self-end">
      <Card className="space-y-1.5 p-3">
        <Link
          to="/transactions"
          className="flex items-center space-x-2 mb-0"
        >
          <img
            src="/icons/favicon.ico"
            alt="Gastos Icon"
            height={32}
            width={32}
          />
          <TypographyH3>Gastos</TypographyH3>
        </Link>
        <div>
          <p className="mb-1 text-md font-medium text-muted-foreground">
            Account
          </p>
          <AccountSelector />
        </div>
        <div>
          <p className="mb-1 text-md font-medium text-muted-foreground">
            Menu
          </p>
          <nav className="flex flex-col gap-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.route;
              return (
                <Link
                  key={item.label}
                  to={item.route}
                  className={cn(
                    'flex items-center gap-2 rounded-md px-2 py-2 text-md text-foreground transition-colors hover:bg-muted-foreground/20',
                    isActive && 'bg-gray-300'
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>
                    {item.label[0].toUpperCase() +
                      item.label.slice(1)}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </Card>
    </aside>
  );
}
