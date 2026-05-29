import { useTranslation } from 'react-i18next';
import type { Notebook } from '~/models';

interface NotebookMetadataProps {
  notebook: Notebook;
  modifiedLabel: string;
}

export const NotebookMetadata = ({
  notebook,
  modifiedLabel,
}: NotebookMetadataProps) => {
  const { t } = useTranslation('homeworks');
  return (
    <div className="notebook-metadata" data-testid="homeworks-metadata">
      <h2>{notebook.title}</h2>
      {notebook.owner && (
        <em>
          {t('homeworks.notebook.of', 'Carnet de')}{' '}
          <a
            className="notebook-owner-link"
            href={`/userbook/annuaire#${notebook.owner.userId}`}
          >
            {notebook.owner.displayName}
          </a>
          {modifiedLabel && (
            <>
              . {t('homeworks.last.modified', 'Dernière modification le')}{' '}
              {modifiedLabel}.
            </>
          )}
        </em>
      )}
    </div>
  );
};
