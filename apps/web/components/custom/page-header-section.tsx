import { TypographyH3 } from '@/components/custom/typography';
import {
  ChevronLeft,
  Ellipsis,
  type LucideIcon,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '../ui/button';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  className?: string;
  secondaryButton?: boolean;
  secondaryButtonIcon?: LucideIcon;
  secondaryAction?: ReactNode;
  navigateTo?: string;
  content?: ReactNode;
}

export default function PageHeaderSection({
  title,
  secondaryButton,
  secondaryButtonIcon: SecondaryIcon = Ellipsis,
  secondaryAction,
  navigateTo,
  content,
}: PageHeaderProps) {
  const navigate = useNavigate();

  return (
    <section className="flex flex-col space-y-3 md:space-y-4">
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
          {title}
        </TypographyH3>
        {secondaryAction ? (
          secondaryAction
        ) : secondaryButton && navigateTo ? (
          <Button
            onClick={() => navigate(navigateTo)}
            variant="default"
            size="icon"
            className="rounded-full"
          >
            <SecondaryIcon className="size-6" />
          </Button>
        ) : (
          <div className="size-10" aria-hidden="true" />
        )}
      </div>
      {content && <div className="relative">{content}</div>}
    </section>
  );
}
