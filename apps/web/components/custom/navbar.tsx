import { Link } from 'react-router';
import { useIsMobile } from '@/hooks/use-mobile';
import { TypographyH3 } from '@/components/custom/typography';
import AccountSelector from './account-selector';
import { cn } from '@/lib/utils';

function Navbar() {
  const isMobile = useIsMobile();

  return (
    <div className="sticky top-0 z-10 h-12 md:h-14 md:pr-3">
      <nav
        className={cn(
          'flex h-[50px] w-full items-center justify-between bg-white p-2',
          isMobile
            ? 'border-b-2'
            : 'border-l-2 border-r-2 border-b-2 rounded-bl-xl rounded-br-xl'
        )}
      >
        <Link
          to="/transactions"
          className="flex items-center space-x-2"
        >
          <img
            src="/icons/favicon.ico"
            alt="Gastos Icon"
            height={32}
            width={32}
          />
          <TypographyH3>Gastos</TypographyH3>
        </Link>

        {/* Select Accounts Dropdown */}
        {isMobile && <AccountSelector />}
      </nav>
    </div>
  );
}

export default Navbar;
