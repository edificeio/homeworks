import { useCallback, useMemo, useState } from 'react';
import {
  Button,
  Checkbox,
  ConfirmModal,
  Flex,
  Modal,
  Select,
} from '@edifice.io/react';
import { useTranslation } from 'react-i18next';
import { DayOfWeek } from '~/models';
import type { Repeat } from '~/models';
import {
  countRecurrenceOccurrences,
  getDayOfWeek,
  uuid,
} from '~/utils/recurrence';

interface RecurrenceModalProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Existing repeat pattern to edit, or null for new */
  repeat: Repeat | null;
  /** The date of the current day (YYYY-MM-DD) */
  currentDate: string;
  /** Callback when user saves the repeat configuration */
  onSave: (repeat: Repeat) => void;
  /** Callback when user removes the repeat */
  onRemove?: () => void;
  /** Callback when user cancels */
  onCancel: () => void;
}

export const RecurrenceModal = ({
  isOpen,
  repeat: initialRepeat,
  currentDate,
  onSave,
  onRemove,
  onCancel,
}: RecurrenceModalProps) => {
  const { t } = useTranslation('homeworks');

  const ALL_DAYS = useMemo<{ value: DayOfWeek; label: string }[]>(
    () => [
      { value: DayOfWeek.M, label: t('homeworks.day.short.monday', 'L') },
      { value: DayOfWeek.Tu, label: t('homeworks.day.short.tuesday', 'M') },
      { value: DayOfWeek.W, label: t('homeworks.day.short.wednesday', 'Me') },
      { value: DayOfWeek.Th, label: t('homeworks.day.short.thursday', 'J') },
      { value: DayOfWeek.F, label: t('homeworks.day.short.friday', 'V') },
      { value: DayOfWeek.Sa, label: t('homeworks.day.short.saturday', 'S') },
    ],
    [t],
  );

  const PACE_OPTIONS = useMemo(
    () => [
      { value: '1', label: t('homeworks.recurrence.weekly', 'Chaque semaine') },
      {
        value: '2',
        label: t('homeworks.recurrence.biweekly', 'Toutes les 2 semaines'),
      },
    ],
    [t],
  );

  const currentDow = useMemo(
    () => getDayOfWeek(new Date(currentDate + 'T00:00:00')),
    [currentDate],
  );

  const [days, setDays] = useState<DayOfWeek[]>(
    initialRepeat?.pattern.days ?? (currentDow ? [currentDow] : []),
  );
  const [paceSize, setPaceSize] = useState<number>(
    initialRepeat?.pattern.paceSize ?? 1,
  );
  const [endDate, setEndDate] = useState<string>(initialRepeat?.endDate ?? '');
  const [repeatId] = useState<string>(initialRepeat?.id ?? uuid());
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);

  const toggleDay = useCallback((day: DayOfWeek) => {
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  }, []);

  const repeatForCount: Repeat | null = useMemo(() => {
    if (!endDate || days.length === 0) return null;
    return { id: repeatId, endDate, pattern: { paceSize, days } };
  }, [repeatId, endDate, paceSize, days]);

  const occurrenceCount = useMemo(() => {
    if (!repeatForCount) return 0;
    return countRecurrenceOccurrences(currentDate, repeatForCount);
  }, [currentDate, repeatForCount]);

  const isValid = useMemo(() => {
    if (!endDate || days.length === 0) return false;
    const end = new Date(endDate + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (end <= today) return false;
    const maxDate = new Date();
    maxDate.setFullYear(maxDate.getFullYear() + 1);
    if (end > maxDate) return false;
    if (currentDow && !days.includes(currentDow)) return false;
    return true;
  }, [endDate, days, currentDow]);

  const handleSave = useCallback(() => {
    if (!isValid) return;
    onSave({ id: repeatId, endDate, pattern: { paceSize, days } });
  }, [isValid, onSave, repeatId, endDate, paceSize, days]);

  const hasChanges = useMemo(() => {
    const initDays =
      initialRepeat?.pattern.days ?? (currentDow ? [currentDow] : []);
    const initPace = initialRepeat?.pattern.paceSize ?? 1;
    const initEnd = initialRepeat?.endDate ?? '';
    return (
      endDate !== initEnd ||
      paceSize !== initPace ||
      JSON.stringify([...days].sort()) !== JSON.stringify([...initDays].sort())
    );
  }, [days, paceSize, endDate, initialRepeat, currentDow]);

  const handleCancel = useCallback(() => {
    if (hasChanges) {
      setCancelConfirmOpen(true);
    } else {
      onCancel();
    }
  }, [hasChanges, onCancel]);

  // EFF Select requires the full option object to display the label correctly
  const selectedPace = PACE_OPTIONS.find((o) => o.value === String(paceSize));

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onModalClose={handleCancel} id="recurrence-modal">
      <Modal.Header onModalClose={handleCancel}>
        {t('homeworks.recurrence.title', 'Récurrence')}
      </Modal.Header>
      <Modal.Body>
        <Flex direction="column" gap="16">
          {/* Frequency + Days on the same row */}
          <Flex gap="16" align="start" justify="between">
            <Flex
              direction="column"
              gap="8"
              className="recurrence-frequency-col"
            >
              <p className="recurrence-section-label">
                {t('homeworks.recurrence.frequency', 'Fréquence')}
              </p>
              <Select
                options={PACE_OPTIONS}
                placeholderOption={t(
                  'homeworks.recurrence.select.frequency',
                  'Sélectionner la fréquence',
                )}
                selectedValue={selectedPace}
                onValueChange={(opt) =>
                  setPaceSize(
                    Number(
                      typeof opt === 'object'
                        ? (opt as { value: string }).value
                        : opt,
                    ),
                  )
                }
                block
                data-testid="homeworks-select-pace"
              />
            </Flex>

            <Flex direction="column" gap="8">
              <p className="recurrence-section-label">
                {t('homeworks.recurrence.days', 'Jours')}
              </p>
              <Flex gap="8" wrap="wrap">
                {ALL_DAYS.map(({ value, label }) => (
                  <Checkbox
                    key={value}
                    checked={days.includes(value)}
                    onChange={() => toggleDay(value)}
                    label={label}
                    disabled={value === currentDow}
                    data-testid={`homeworks-checkbox-day-${value}`}
                  />
                ))}
              </Flex>
            </Flex>
          </Flex>

          {/* End date — native input for reliable controlled behaviour */}
          <div>
            <p className="recurrence-section-label">
              {t('homeworks.recurrence.enddate', 'Date de fin')}
            </p>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="hw-entry-input"
              data-testid="homeworks-input-enddate"
            />
          </div>

          {occurrenceCount > 0 && (
            <p className="recurrence-count">
              {t('homeworks.recurrence.count', {
                defaultValue: '[[count]] occurrence(s) prévue(s)',
                count: occurrenceCount,
              })}
            </p>
          )}
        </Flex>
      </Modal.Body>
      <Modal.Footer>
        {initialRepeat && onRemove && (
          <Button
            color="danger"
            variant="ghost"
            onClick={() => setRemoveConfirmOpen(true)}
            data-testid="homeworks-button-recurrence-remove"
          >
            {t('homeworks.recurrence.remove', 'Supprimer la récurrence')}
          </Button>
        )}
        <Button
          color="tertiary"
          variant="ghost"
          onClick={handleCancel}
          data-testid="homeworks-button-recurrence-cancel"
        >
          {t('cancel', 'Annuler')}
        </Button>
        <Button
          color="primary"
          onClick={handleSave}
          disabled={!isValid}
          data-testid="homeworks-button-recurrence-save"
        >
          {t('validate', 'Valider')}
        </Button>
      </Modal.Footer>
      <ConfirmModal
        id="homeworks-confirm-cancel-recurrence"
        isOpen={cancelConfirmOpen}
        onCancel={() => setCancelConfirmOpen(false)}
        onSuccess={onCancel}
        header={t(
          'homeworks.recurrence.cancel.title',
          'Annuler les modifications',
        )}
        body={t(
          'homeworks.recurrence.cancel.confirm',
          'Voulez-vous annuler vos modifications ?',
        )}
      />
      <ConfirmModal
        id="homeworks-confirm-remove-recurrence"
        isOpen={removeConfirmOpen}
        onCancel={() => setRemoveConfirmOpen(false)}
        onSuccess={() => {
          setRemoveConfirmOpen(false);
          onRemove?.();
        }}
        header={t(
          'homeworks.recurrence.remove.title',
          'Suppression de la récurrence de votre activité',
        )}
        body={t(
          'homeworks.recurrence.remove.confirm',
          "Vous allez supprimer la récurrence de l'activité. Toutes les autres occurrences seront supprimées à l'exception de celle-ci.",
        )}
      />
    </Modal>
  );
};
