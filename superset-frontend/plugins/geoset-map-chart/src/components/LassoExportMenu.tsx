import { useEffect, useMemo, useState } from 'react';
import { styled, t } from '@superset-ui/core';
import { Button, Icons, Popover } from '@superset-ui/core/components';
import { message } from 'antd';
import type { GeoJsonFeature } from '../types';
import { exportToCSV, exportToExcel } from '../utils/lassoExport';
import { KebabIcon, DownloadIcon } from './icons';

interface LassoExportMenuProps {
  features: GeoJsonFeature[];
  exportColumns?: string[];
}

const selectedColumnsCache = new Map<string, string[]>();

const getSelectionCacheKey = (columns?: string[]) =>
  JSON.stringify(columns ?? []);

const IconButton = styled.button(
  ({ theme }) => `
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  color: ${theme.colorTextSecondary};

  &:hover {
    background: ${theme.colorBgTextHover};
    color: ${theme.colorText};
  }
`,
);

const MenuPanel = styled.div(
  ({ theme }) => `
  min-width: 170px;
  background: ${theme.colorBgElevated};
  border-radius: 6px;
  box-shadow: 0 4px 12px ${theme.colorText}1F;
  overflow: hidden;
`,
);

const MenuHeader = styled.div(
  ({ theme }) => `
  padding: 8px 12px 6px;
  font-size: 11px;
  font-weight: 600;
  color: ${theme.colorTextSecondary};
  border-bottom: 1px solid ${theme.colorBorderSecondary};
`,
);

const MenuItem = styled.button<{ $disabled?: boolean }>(
  ({ theme, $disabled }) => `
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 12px;
  background: transparent;
  border: none;
  cursor: ${$disabled ? 'default' : 'pointer'};
  font-family: inherit;
  font-size: 13px;
  color: ${$disabled ? theme.colorTextSecondary : theme.colorText};
  opacity: ${$disabled ? 0.5 : 1};
  text-align: left;
  white-space: nowrap;

  &:hover {
    background: ${$disabled ? 'transparent' : theme.colorBgTextHover};
  }
`,
);

const ColumnPicker = styled.div`
  width: 240px;
  padding: 10px 12px;
`;

const ColumnPickerHeader = styled.div(
  ({ theme }) => `
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 600;
  color: ${theme.colorText};
`,
);

const ColumnPickerList = styled.div`
  max-height: 300px;
  overflow-y: auto;
`;

const ColumnPickerRow = styled.label(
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

const ColumnPickerActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
`;

export default function LassoExportMenu({
  features,
  exportColumns,
}: LassoExportMenuProps) {
  const [open, setOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const availableColumns = useMemo(() => {
    const featureColumns = new Set<string>();
    features.forEach(feature => {
      Object.keys(feature.properties ?? {}).forEach(column =>
        featureColumns.add(column),
      );
    });

    const configuredColumns = (exportColumns ?? []).filter(column =>
      featureColumns.has(column),
    );

    return configuredColumns.length > 0
      ? configuredColumns
      : Array.from(featureColumns);
  }, [exportColumns, features]);
  const selectionCacheKey = useMemo(
    () => getSelectionCacheKey(exportColumns),
    [exportColumns],
  );
  const [selectedColumns, setSelectedColumns] =
    useState<string[]>(
      () => selectedColumnsCache.get(selectionCacheKey) ?? availableColumns,
    );

  useEffect(() => {
    const cachedColumns = selectedColumnsCache.get(selectionCacheKey);
    if (cachedColumns) {
      setSelectedColumns(cachedColumns);
    } else {
      selectedColumnsCache.set(selectionCacheKey, availableColumns);
      setSelectedColumns(availableColumns);
    }
  }, [availableColumns, selectionCacheKey]);

  useEffect(() => {
    selectedColumnsCache.set(selectionCacheKey, selectedColumns);
  }, [selectedColumns, selectionCacheKey]);

  const exportableSelectedColumns = selectedColumns.filter(column =>
    availableColumns.includes(column),
  );

  const toggleColumn = (column: string) => {
    setSelectedColumns(current =>
      current.includes(column)
        ? current.filter(selected => selected !== column)
        : [...current, column],
    );
  };

  const exportCSV = () => {
    try {
      exportToCSV(features, exportableSelectedColumns);
      message.success({ content: t('CSV exported successfully'), duration: 3 });
    } catch (err) {
      message.error({ content: t('Failed to export CSV'), duration: 5 });
    }
    setOpen(false);
  };

  const exportExcel = () => {
    exportToExcel(features, exportableSelectedColumns)
      .then(() =>
        message.success({
          content: t('Excel exported successfully'),
          duration: 3,
        }),
      )
      .catch(() =>
        message.error({ content: t('Failed to export Excel'), duration: 5 }),
      );
    setOpen(false);
  };

  const content = (
    <MenuPanel role="menu" aria-label={t('Export formats')}>
      {pickerOpen ? (
        <ColumnPicker>
          <ColumnPickerHeader>
            {t('Select columns to export')}
          </ColumnPickerHeader>
          <ColumnPickerList>
            {availableColumns.map(column => (
              <ColumnPickerRow key={column} title={column}>
                <input
                  type="checkbox"
                  checked={selectedColumns.includes(column)}
                  onChange={() => toggleColumn(column)}
                />
                {column}
              </ColumnPickerRow>
            ))}
          </ColumnPickerList>
          <ColumnPickerActions>
            <Button
              htmlType="button"
              buttonStyle="tertiary"
              showMarginRight={false}
              onClick={() => setSelectedColumns(availableColumns)}
            >
              {t('Select all')}
            </Button>
            <Button
              htmlType="button"
              buttonStyle="primary"
              showMarginRight={false}
              disabled={selectedColumns.length === 0}
              onClick={() => setPickerOpen(false)}
            >
              {t('Done')}
            </Button>
          </ColumnPickerActions>
        </ColumnPicker>
      ) : (
        <>
          <MenuHeader>{t('Download')}</MenuHeader>
          <MenuItem
            role="menuitem"
            onClick={() => setPickerOpen(true)}
            disabled={availableColumns.length === 0}
          >
            <Icons.TableOutlined iconSize="s" /> {t('Select columns')}
          </MenuItem>
          <MenuItem
            role="menuitem"
            onClick={exportCSV}
            disabled={exportableSelectedColumns.length === 0}
          >
            <DownloadIcon /> {t('Export to .CSV')}
          </MenuItem>
          <MenuItem
            role="menuitem"
            onClick={exportExcel}
            disabled={exportableSelectedColumns.length === 0}
          >
            <DownloadIcon /> {t('Export to Excel')}
          </MenuItem>
        </>
      )}
    </MenuPanel>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      open={open}
      onOpenChange={nextOpen => {
        setOpen(nextOpen);
        if (!nextOpen) setPickerOpen(false);
      }}
      placement="rightTop"
      styles={{ body: { padding: 0 } }}
      arrow={false}
    >
      <IconButton
        aria-label={t('Export options')}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <KebabIcon />
      </IconButton>
    </Popover>
  );
}
