import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  Card,
  CardContent,
  CardHeader,
} from '@/components/ui/card';
import {
  CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { tabItems } from '@/lib/data';
import { Separator } from '@/components/ui/separator';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import type { DateRange } from 'react-day-picker';
import { useMounted } from '@/hooks/use-mounted';

interface DateTransactionCardProps {
  onDateRangeChange?: (
    dateStart: string,
    dateEnd: string,
    dateDisplay: string
  ) => void;
  onTabChange?: (tab: string) => void;
  content?: ReactNode;
  initialTab?: string;
  initialDateStart?: string;
  initialDateEnd?: string;
}

const parseLocalDate = (value?: string) => {
  if (!value) return undefined;

  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
};

function DateSelectCard({
  content,
  onDateRangeChange,
  onTabChange,
  initialTab,
  initialDateStart,
  initialDateEnd,
}: DateTransactionCardProps) {
  const [activeTab, setActiveTab] = useState(
    initialTab ?? 'weekly'
  );
  const [currentDate, setCurrentDate] = useState(() => {
    const restoredDate = parseLocalDate(initialDateStart);
    // eslint-disable-next-line react/purity
    return restoredDate ?? new Date();
  });
  const newDate = new Date(currentDate);
  const [isCustomRange, setIsCustomRange] = useState(
    initialTab === ''
  );
  const [datePickerOpen, setDatePickerOpen] =
    useState(false);
  const [dateRange, setDateRange] = useState<
    DateRange | undefined
  >(() => {
    const from = parseLocalDate(initialDateStart);
    const to = parseLocalDate(initialDateEnd);

    return from && to
      ? { from, to }
      : { from: undefined, to: undefined };
  });
  const isMounted = useMounted();

  // Return dateStart, dateEnd, and dateDisplay
  const getDateRange = () => {
    // Format dates in local timezone (not UTC)
    const toLocalISODate = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(
        2,
        '0'
      );
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    if (isCustomRange && dateRange?.from && dateRange?.to) {
      // Start and end of the day in local time
      const fromDate = new Date(dateRange.from);
      fromDate.setHours(0, 0, 0, 0);

      const toDate = new Date(dateRange.to);
      toDate.setHours(23, 59, 59, 999);

      return {
        dateStart: toLocalISODate(fromDate),
        dateEnd: toLocalISODate(toDate),
        dateDisplay: `${fromDate.toLocaleDateString(
          'en-US',
          {
            month: 'long',
            day: 'numeric',
          }
        )} - ${toDate.toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        })}`,
      };
    }

    if (activeTab === 'weekly') {
      const dateStart = new Date(newDate),
        dayOfWeek = dateStart.getDay(),
        diff =
          dateStart.getDate() -
          dayOfWeek +
          (dayOfWeek === 0 ? -6 : 1);

      // Create a new date for Monday
      const monday = new Date(dateStart);
      monday.setDate(diff);
      monday.setHours(0, 0, 0, 0);

      // Create Sunday by adding 6 days to Monday
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);

      return {
        dateStart: toLocalISODate(monday),
        dateEnd: toLocalISODate(sunday),
        dateDisplay: `${monday.toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        })} - ${sunday.toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
        })}`,
      };
    } else if (activeTab === 'monthly') {
      // Use local time, not UTC
      const dateStart = new Date(
        newDate.getFullYear(),
        newDate.getMonth(),
        1
      );
      dateStart.setHours(0, 0, 0, 0);

      const dateEnd = new Date(
        newDate.getFullYear(),
        newDate.getMonth() + 1,
        0
      );
      dateEnd.setHours(23, 59, 59, 999);

      return {
        dateStart: toLocalISODate(dateStart),
        dateEnd: toLocalISODate(dateEnd),
        dateDisplay: dateStart.toLocaleDateString('en-US', {
          month: 'long',
          year: 'numeric',
        }),
      };
    } else {
      // Yearly
      const dateStart = new Date(
        newDate.getFullYear(),
        0,
        1
      );
      dateStart.setHours(0, 0, 0, 0);

      const dateEnd = new Date(
        newDate.getFullYear(),
        11,
        31
      );
      dateEnd.setHours(23, 59, 59, 999);

      return {
        dateStart: toLocalISODate(dateStart),
        dateEnd: toLocalISODate(dateEnd),
        dateDisplay: dateStart.toLocaleDateString('en-US', {
          year: 'numeric',
        }),
      };
    }
  };

  // Variables for date handling: filtering, display, etc
  const { dateStart, dateEnd, dateDisplay } =
    getDateRange();

  // Disabled state for prev and next buttons
  const disabled = useMemo(() => {
    // eslint-disable-next-line react/purity
    const today = new Date();
    const convertedDateEnd = new Date(dateEnd);

    if (isCustomRange) {
      return { prev: true, next: true };
    }
    if (convertedDateEnd >= today) {
      return { prev: false, next: true };
    }
    return { prev: false, next: false };
  }, [isCustomRange, dateEnd]);

  // Function to handle previous or next
  const handleDateChange = (direction: 'prev' | 'next') => {
    // Prevent moving to future dates
    if (disabled.next && direction === 'next') {
      return;
    }

    // Prevent moving if Custom Range is applied
    if (isCustomRange && disabled.prev && disabled.next) {
      return;
    }

    if (activeTab === 'weekly') {
      newDate.setDate(
        newDate.getDate() + (direction === 'prev' ? -7 : 7)
      );
    } else if (activeTab === 'monthly') {
      newDate.setMonth(
        newDate.getMonth() + (direction === 'prev' ? -1 : 1)
      );
    } else if (activeTab === 'yearly') {
      newDate.setFullYear(
        newDate.getFullYear() +
          (direction === 'prev' ? -1 : 1)
      );
    }

    setCurrentDate(newDate);
  };

  // Custom Date Range Handling
  const handleCancelCustomRange = (value?: string) => {
    const nextTab = value || 'weekly';
    setIsCustomRange(false);
    setDateRange({
      from: undefined,
      to: undefined,
    });
    setActiveTab(nextTab);
    onTabChange?.(nextTab);
    setDatePickerOpen(false);
  };
  const handleApplyCustomRange = () => {
    if (dateRange?.from && dateRange?.to) {
      setActiveTab('');
      onTabChange?.('');
      setIsCustomRange(true);
      setDatePickerOpen(false);
    }
  };

  // Call onDateRangeChange whenever the date range changes
  useEffect(() => {
    if (onDateRangeChange) {
      onDateRangeChange(dateStart, dateEnd, dateDisplay);
    }
  }, [dateStart, dateEnd, dateDisplay, onDateRangeChange]);

  // Prevent rendering until the client has mounted
  if (!isMounted) {
    return null;
  }

  return (
    <section
      className={`
        transition-all
        ease-in-out pt-2 md:pt-4 px-3
      `}
    >
      <Card
        className={`border-2 mt-0'
        `}
      >
        <CardHeader
          className="flex
          flex-col
          justify-center
          items-center -mt-2"
        >
          <div className="flex justify-center items-center gap-x-2">
            {/* Date Range Selection */}
            <Popover
              open={datePickerOpen}
              onOpenChange={setDatePickerOpen}
            >
              <PopoverTrigger
                nativeButton={false}
                render={
                  <div
                    className={`${isCustomRange ? 'bg-green-300' : ''} p-[3px] flex justify-center items-center rounded-sm`}
                  />
                }
              >
                <CalendarIcon />
              </PopoverTrigger>
              <PopoverContent
                className="w-auto overflow-hidden p-0"
                align="start"
              >
                <div className="p-0 flex flex-col">
                  <Calendar
                    mode="range"
                    disabled={(date) => date > new Date()}
                    selected={dateRange}
                    onSelect={(range) =>
                      setDateRange(range)
                    }
                  />
                  <div className="p-2 flex gap-2 -mt-3">
                    <Button
                      size="sm"
                      onClick={() =>
                        handleCancelCustomRange()
                      }
                      className="flex-1 bg-red-500 text-xs"
                    >
                      {isCustomRange ? 'Clear' : 'Cancel'}
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleApplyCustomRange}
                      className="flex-1 text-xs"
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {/* Tabs Selection */}
            <Tabs
              defaultValue="daily"
              value={activeTab}
              onValueChange={(value) => {
                handleCancelCustomRange(value);
              }}
            >
              <TabsList className="bg-white">
                {tabItems.map((item, index) => (
                  <TabsTrigger
                    value={item.value}
                    key={index}
                    className="md:text-md"
                  >
                    {/* Capitalized first letter of item.value */}
                    {item.value.charAt(0).toUpperCase() +
                      item.value.slice(1)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          {/* Date Display and Date Change */}
          <div className="w-full md:mt-1">
            <div
              className="flex
                justify-between
                items-center
                font-semibold"
            >
              <ChevronLeft
                className={`cursor-pointer ${disabled.prev && 'opacity-50'}`}
                onClick={() => handleDateChange('prev')}
              />
              <span className="text-base md:text-lg">
                {dateDisplay}
              </span>
              <ChevronRight
                className={`cursor-pointer ${disabled.next && 'opacity-50'}`}
                onClick={() => handleDateChange('next')}
              />
            </div>
          </div>
        </CardHeader>
        {content && (
          <>
            <Separator />
            <CardContent className="flex flex-col gap-y-2">
              {content}
            </CardContent>
          </>
        )}
      </Card>
    </section>
  );
}

export default DateSelectCard;
