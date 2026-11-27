import React, { useMemo, useCallback } from 'react';
import { AllCommunityModule, ModuleRegistry, themeQuartz } from 'ag-grid-community';
import type { ColDef, GridReadyEvent, GridOptions } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import './DataGrid.css';

// Register AG Grid Community modules once
ModuleRegistry.registerModules([AllCommunityModule]);

/**
 * Retro 2010 Pale theme built on top of AG Grid's Quartz base theme.
 * Matches the existing #ece9d8 / #f4f2e8 palette used across
 * HealthChecker and Subscription UIs.
 */
export const retroTheme = themeQuartz.withParams({
  fontFamily: 'Tahoma, "Segoe UI", sans-serif',
  fontSize: 13,
  headerFontWeight: 600,
  headerFontSize: 12,
  backgroundColor: '#ffffff',
  foregroundColor: '#222222',
  headerBackgroundColor: '#ece9d8',
  headerTextColor: '#333333',
  borderColor: '#c7c2ac',
  rowHoverColor: '#f7f5ed',
  accentColor: '#3e6388',
  borderRadius: 2,
  spacing: 4,
  wrapperBorderRadius: 2,
  columnBorder: true,
});

export interface DataGridProps<TData = any> {
  /** AG Grid column definitions */
  columnDefs: ColDef<TData>[];
  /** Row data array */
  rowData: TData[] | null;
  /** Title shown above the grid */
  title?: string;
  /** Subtitle / description */
  subtitle?: string;
  /** Extra toolbar content (e.g. Refresh button) rendered to the right of the header */
  toolbar?: React.ReactNode;
  /** Error banner text */
  error?: string | null;
  /** Success banner text */
  success?: string | null;
  /** Height of the grid container (CSS value). Defaults to 'auto' (domLayout='autoHeight') */
  height?: string;
  /** Override AG Grid default column definition */
  defaultColDef?: ColDef<TData>;
  /** Enable the built-in AG Grid quick-filter search bar */
  quickFilter?: boolean;
  /** Quick filter placeholder text */
  quickFilterPlaceholder?: string;
  /** Count label suffix (e.g. 'containers') */
  countLabel?: string;
  /** Current displayed count override (useful when server-side filtering) */
  displayedCount?: number;
  /** Message shown when there are no rows */
  noRowsMessage?: string;
  /** Message shown while data is loading */
  loadingMessage?: string;
  /** Additional AG Grid options passed through */
  gridOptions?: GridOptions<TData>;
  /** Callback when the grid is ready */
  onGridReady?: (event: GridReadyEvent<TData>) => void;
  /** Additional class name on the root container */
  className?: string;
  /** Row key getter — maps to AG Grid's getRowId */
  getRowId?: (params: { data: TData }) => string;
  /** Enable pagination (defaults to false) */
  pagination?: boolean;
  /** Pagination page size (defaults to 20) */
  paginationPageSize?: number;
}

function DataGrid<TData = any>({
  columnDefs,
  rowData,
  title,
  subtitle,
  toolbar,
  error,
  success,
  height,
  defaultColDef: userDefaultColDef,
  quickFilter = false,
  quickFilterPlaceholder = 'Search...',
  countLabel,
  displayedCount,
  noRowsMessage = 'No records found.',
  loadingMessage = 'Loading...',
  gridOptions,
  onGridReady,
  className,
  getRowId,
  pagination = false,
  paginationPageSize = 20,
}: DataGridProps<TData>) {
  const [filterText, setFilterText] = React.useState('');
  const [rowCount, setRowCount] = React.useState<number | null>(null);

  const defaultColDef = useMemo<ColDef<TData>>(
    () => ({
      sortable: true,
      resizable: true,
      filter: true,
      minWidth: 80,
      ...userDefaultColDef,
    }),
    [userDefaultColDef]
  );

  const handleGridReady = useCallback(
    (event: GridReadyEvent<TData>) => {
      event.api.sizeColumnsToFit();
      setRowCount(event.api.getDisplayedRowCount());
      onGridReady?.(event);
    },
    [onGridReady]
  );

  const handleModelUpdated = useCallback(() => {
    // We'll grab count from the grid ref if needed; for now we track via state
  }, []);

  const useAutoHeight = !height;
  const containerStyle = useMemo(
    () =>
      useAutoHeight
        ? { width: '100%' }
        : { width: '100%', height },
    [height, useAutoHeight]
  );

  const count = displayedCount ?? rowData?.length ?? 0;

  return (
    <div className={`datagrid-root ${className || ''}`}>
      {(title || toolbar) && (
        <div className="datagrid-header">
          <div>
            {title && <h2 className="datagrid-title">{title}</h2>}
            {subtitle && <p className="datagrid-subtitle">{subtitle}</p>}
          </div>
          {toolbar && <div className="datagrid-toolbar-slot">{toolbar}</div>}
          {rowCount}
        </div>
      )}

      {error && (
        <div className="datagrid-banner datagrid-banner--error">
          <span>⚠️ {error}</span>
        </div>
      )}
      {success && (
        <div className="datagrid-banner datagrid-banner--success">
          <span>✅ {success}</span>
        </div>
      )}

      {quickFilter && (
        <div className="datagrid-search-bar">
          <input
            type="text"
            className="datagrid-search-input"
            placeholder={quickFilterPlaceholder}
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
          />
          {countLabel && (
            <span className="datagrid-count-pill">
              {count} {countLabel}
            </span>
          )}
        </div>
      )}

      <div style={containerStyle}>
        <AgGridReact<TData>
          theme={retroTheme}
          columnDefs={columnDefs}
          rowData={rowData}
          defaultColDef={defaultColDef}
          domLayout={useAutoHeight ? 'autoHeight' : 'normal'}
          quickFilterText={quickFilter ? filterText : undefined}
          overlayNoRowsTemplate={`<span class="datagrid-overlay">${noRowsMessage}</span>`}
          overlayLoadingTemplate={`<span class="datagrid-overlay">${loadingMessage}</span>`}
          onGridReady={handleGridReady}
          onModelUpdated={handleModelUpdated}
          getRowId={getRowId}
          pagination={pagination}
          paginationPageSize={paginationPageSize}
          animateRows={true}
        {...gridOptions}
        />
      </div>
    </div>
  );
}

export default DataGrid;
export type { ColDef, GridReadyEvent };
