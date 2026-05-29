import clsx from 'clsx';
import { Flex } from '@edifice.io/react';
import { useTranslation } from 'react-i18next';
import type { WeekdayName } from '~/models';
import { WEEKDAY_LABELS, WEEKDAYS } from '~/config';

interface DaySidebarProps {
  /** Currently active day (highlighted tab) */
  activeDay?: WeekdayName | null;
  /** Callback when a day tab is clicked */
  onDayClick: (day: WeekdayName) => void;
}

/**
 * Colored day tabs displayed on the right side of the notebook.
 * Each tab represents a weekday (Monday to Saturday) with a distinct color.
 */
export const DaySidebar = ({ activeDay, onDayClick }: DaySidebarProps) => {
  const { t } = useTranslation('homeworks');

  return (
    <Flex
      direction="column"
      className="notebook-side"
      data-testid="homeworks-sidebar"
    >
      {WEEKDAYS.map((day) => (
        <button
          key={day}
          className={clsx('notebook-side-tab', day, {
            active: activeDay === day,
          })}
          onClick={() => onDayClick(day)}
          data-testid={`homeworks-button-day-${day}`}
          aria-label={t(WEEKDAY_LABELS[day])}
          type="button"
        >
          <span className="notebook-side-tab-label">
            {t(WEEKDAY_LABELS[day])}
          </span>
        </button>
      ))}
    </Flex>
  );
};
