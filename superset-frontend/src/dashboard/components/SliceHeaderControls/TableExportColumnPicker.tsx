import { useEffect, useMemo, useState } from 'react';
import { styled, t } from '@superset-ui/core';
import { Button, Icons, Popover } from '@superset-ui/core/components';

interface TableExportColumn {
  key: string;
  label: string;
}

interface TableExportColumnPickerProps {
  columns: TableExportColumn[];
  selectedColumns: string[];
  onSelectionChange: (columns: string[]) => void;
  onInteraction: () => void;
  onDone?: () => void;
}

const PickerTrigger = styled.div(
  ({ theme }) => `
  display: flex;
  align-items: center;
  gap: ${theme.sizeUnit}px;
`,
);

const Panel = styled.div(
  ({ theme }) => `
  min-width: 260px;
  background: ${theme.colorBgElevated};
  border-radius: 6px;
  box-shadow: 0 4px 12px ${theme.colorText}1F;
  overflow: hidden;
`,
);

const Picker = styled.div`
  width: 240px;
  padding: 10px 12px;
`;

const Header = styled.div(
  ({ theme }) => `
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 600;
  color: ${theme.colorText};
`,
);

const List = styled.div`
  max-height: 300px;
  overflow-y: auto;
`;

const Row = styled.label(
  ({ theme }) => `
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 0;
  font-size: 13px;
  color: ${theme.colorText};
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`,
);

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
`;

export default function TableExportColumnPicker({
  columns,
  selectedColumns,
  onSelectionChange,
  onInteraction,
  onDone,
}: TableExportColumnPickerProps) {
  const [open, setOpen] = useState(false);
  const [draftColumns, setDraftColumns] = useState(selectedColumns);
  const availableKeys = useMemo(
    () => columns.map(column => column.key),
    [columns],
  );

  useEffect(() => {
    setDraftColumns(selectedColumns);
  }, [selectedColumns]);

  const content = (
    <Panel
      onMouseDown={event => event.stopPropagation()}
      onClick={event => event.stopPropagation()}
    >
      <Picker>
        <Header>{t('Select columns to export')}</Header>
        <List>
          {columns.map(column => (
            <Row key={column.key} title={column.label}>
              <input
                type="checkbox"
                checked={draftColumns.includes(column.key)}
                onChange={() =>
                  setDraftColumns(current =>
                    current.includes(column.key)
                      ? current.filter(key => key !== column.key)
                      : [...current, column.key],
                  )
                }
              />
              {column.label}
            </Row>
          ))}
        </List>
        <Actions>
          <Button
            htmlType="button"
            buttonStyle="tertiary"
            showMarginRight={false}
            onClick={() => setDraftColumns(availableKeys)}
          >
            {t('Select all')}
          </Button>
          <Button
            htmlType="button"
            buttonStyle="primary"
            showMarginRight={false}
            disabled={draftColumns.length === 0}
            onClick={() => {
              onSelectionChange(draftColumns);
              onDone?.();
              setOpen(false);
            }}
          >
            {t('Done')}
          </Button>
        </Actions>
      </Picker>
    </Panel>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      open={open}
      onOpenChange={nextOpen => {
        if (nextOpen) onInteraction();
        setOpen(nextOpen);
      }}
      placement="rightTop"
      styles={{ body: { padding: 0 } }}
      arrow={false}
    >
      <PickerTrigger
        role="button"
        tabIndex={0}
        onClick={event => {
          onInteraction();
          event.stopPropagation();
        }}
      >
        <Icons.TableOutlined /> {t('Select columns')}
      </PickerTrigger>
    </Popover>
  );
}
