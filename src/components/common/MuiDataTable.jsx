import { useEffect, useMemo, useRef } from 'react'
import Box from '@mui/material/Box'
import { DataGrid, useGridApiRef } from '@mui/x-data-grid'
import { actionFirstColumns } from './actionFirstColumns'

// index / action / checkbox style columns keep their declared width
function isFixedColumn(column) {
  const key = String(column.id || column.field || '').toLowerCase()
  return key === 'index' || key === 'action' || key === 'actions' || key === '#'
}

// room for up to three icon buttons plus padding
function isActionColumn(column) {
  const key = String(column.id || column.field || '').toLowerCase()
  return key === 'action' || key === 'actions'
}

function toGridColumns(columns, data) {
  return actionFirstColumns(columns).map((column) => {
    const sized = column.width != null
    const fixed = Boolean(column.fixed) || isFixedColumn(column)
    return {
      field: column.id,
      headerName: column.label ?? '',
      type: column.type || (column.numeric ? 'number' : 'string'),
      sortable: column.sortable !== false,
      filterable: column.filterable !== false,
      // Autosize (below) fits each column to its content. `width` / `maxWidth` is the most a column may take:
      // longer content is trimmed with an ellipsis instead of pushing neighbours around.
      width: isActionColumn(column) ? Math.max(column.width ?? 0, 130) : column.width ?? column.minWidth ?? 120,
      minWidth: fixed ? (isActionColumn(column) ? Math.max(column.width ?? 0, 130) : column.width ?? 110) : Math.min(column.minWidth ?? 70, column.width ?? 120, 110),
      maxWidth: fixed ? (isActionColumn(column) ? Math.max(column.width ?? 0, 130) : column.width ?? 110) : column.maxWidth ?? (sized ? column.width : 300),
      disableAutosize: fixed,
      align: column.align || 'left',
      headerAlign: column.align || 'left',
      valueGetter: (_value, row) => {
        if (column.valueGetter) return column.valueGetter(row)
        if (column.field) return row?.[column.field]
        const direct = row?.[column.id]
        if (direct == null || typeof direct === 'object') return undefined
        return direct
      },
      renderCell: (params) => {
        const index = data.indexOf(params.row)
        const value = column.render
          ? column.render(params.row, index < 0 ? 0 : index)
          : params.row?.[column.field]
        const hasStyle = column.sx || column.numeric || column.nowrap
        if (!hasStyle) {
          if (typeof value === 'string' || typeof value === 'number') {
            return <span className="cell-ellipsis" title={String(value)}>{value}</span>
          }
          return value
        }
        return (
          <Box
            component="span"
            sx={{
              fontVariantNumeric: column.numeric ? 'tabular-nums' : undefined,
              display: 'block',
              minWidth: 0,
              maxWidth: '100%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: column.nowrap ? 'nowrap' : undefined,
              ...column.sx,
            }}
          >
            {value}
          </Box>
        )
      },
    }
  })
}

export default function MuiDataTable({
  columns,
  data = [],
  getRowKey,
  compact = true,
  emptyLabel = 'No records',
  ...gridProps
}) {
  const gridColumns = useMemo(() => toGridColumns(columns, data), [columns, data])
  const headerHeight = 44
  const apiRef = useGridApiRef()
  const gridApiRef = gridProps.apiRef || apiRef
  const fitKey = useRef(0)

  // fit columns to their content whenever rows / columns change, then spread what is left over evenly
  useEffect(() => {
    const run = ++fitKey.current
    const timer = setTimeout(async () => {
      if (run !== fitKey.current) return
      try {
        const api = gridApiRef.current
        if (!api) return
        await api.autosizeColumns({ includeHeaders: true, includeOutliers: true })
        // autosize's own `expand` leaves a gap on the right, so spread the leftover width ourselves
        const visible = api.getVisibleColumns().filter((col) => col.field !== '__check__')
        const used = visible.reduce((sum, col) => sum + (col.computedWidth ?? col.width), 0) + (api.getColumn('__check__') ? 56 : 0)
        const spare = Math.floor(api.getRootDimensions().viewportInnerSize.width - used)
        const growable = visible.filter((col) => !col.disableAutosize && !isFixedColumn({ id: col.field }))
        if (spare > 0 && growable.length) {
          const extra = spare / growable.length
          api.updateColumns(growable.map((col) => ({ ...col, width: (col.computedWidth ?? col.width) + extra, computedWidth: (col.computedWidth ?? col.width) + extra, maxWidth: Infinity, flex: 0 })))
        }
      } catch (_) { /* grid not ready yet */ }
    }, 120)
    return () => clearTimeout(timer)
  }, [data, gridColumns, gridApiRef])

  return (
    <Box className="sa-scroll" sx={{ width: '100%' }}>
      <DataGrid
        autoHeight
        apiRef={gridApiRef}
        rowHeight={56}
        columnHeaderHeight={gridProps.columnHeaderHeight ?? headerHeight}
        localeText={{ noRowsLabel: emptyLabel }}
        {...gridProps}
        apiRef={gridApiRef}
        disableColumnMenu
        pageSizeOptions={[10, 25, 50]}
        initialState={{
          ...gridProps.initialState,
          columns: {
            ...gridProps.initialState?.columns,
            dimensions: {
              ...gridProps.initialState?.columns?.dimensions,
              ...(gridProps.checkboxSelection ? { __check__: { width: 56, minWidth: 56, maxWidth: 56 } } : {}),
            },
          },
          pagination: {
            paginationModel: {
              page: 0,
              pageSize: 10,
              ...gridProps.initialState?.pagination?.paginationModel,
            },
          },
        }}
        rows={data}
        columns={gridColumns}
        getRowId={(row) => (getRowKey ? getRowKey(row) : row.id)}
        className={`sa-table${compact ? ' sa-table-compact' : ''}`}
        sx={{
          width: '100%',
          minWidth: '0 !important',
          maxWidth: '100%',
          border: 0,
          fontFamily: 'inherit',
          color: 'inherit',
          backgroundColor: 'transparent',
          '--DataGrid-containerBackground': '#f6f8fc',
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: '#f6f8fc',
            // borderBottom: '1px solid #e7ebf3',
          },
          '& .MuiDataGrid-columnHeader': {
            paddingLeft: '10px',
            paddingRight: '10px',
            backgroundColor: '#f6f8fc',
            '&:focus, &:focus-within': {
              outline: 'none',
            },
            '&:hover': {
              backgroundColor: '#eef2f8',
            },
          },
          '& .MuiDataGrid-columnHeaderTitleContainer': {
            overflow: 'hidden',
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            color: '#1e2768',
          },
          '& .MuiDataGrid-columnHeader--sorted .MuiDataGrid-columnHeaderTitle': {
            color: '#1e2768',
          },
          '& .MuiDataGrid-columnHeader--sorted .MuiDataGrid-sortIcon': {
            color: '#1e2768',
          },
          '& .MuiDataGrid-columnSeparator': {
            opacity: 0,
          },
          '& .MuiDataGrid-columnHeader:hover .MuiDataGrid-columnSeparator': {
            opacity: 1,
            color: '#c5cedd',
          },
          '& .MuiDataGrid-cell': {
            minWidth: 0,
            padding: '0 10px',
            borderBottom: '1px solid #eef1f7',
            fontSize: '0.84rem',
            lineHeight: 1.4,
            display: 'flex',
            alignItems: 'center',
          },
          '& .MuiDataGrid-columnHeaderCheckbox, & .MuiDataGrid-cellCheckbox': {
            padding: '0 !important',
            justifyContent: 'center',
          },
          '& .MuiDataGrid-columnHeaderCheckbox .MuiCheckbox-root, & .MuiDataGrid-cellCheckbox .MuiCheckbox-root': {
            padding: '6px',
          },
          '& .MuiDataGrid-cellEmpty': {
            padding: '0 !important',
            border: 0,
            minWidth: 0,
          },
          '& .MuiDataGrid-cell[data-field="action"], & .MuiDataGrid-cell[data-field="actions"]': {
            justifyContent: 'center',
            paddingLeft: '8px',
            paddingRight: '8px',
            overflow: 'visible',
          },
          '& .MuiDataGrid-columnHeader[data-field="action"], & .MuiDataGrid-columnHeader[data-field="actions"]': {
            paddingLeft: '8px',
            paddingRight: '8px',
          },
          '& .MuiDataGrid-columnHeader[data-field="action"] .MuiDataGrid-columnHeaderTitleContainer, & .MuiDataGrid-columnHeader[data-field="actions"] .MuiDataGrid-columnHeaderTitleContainer': {
            justifyContent: 'center',
          },
          '& .MuiDataGrid-row:last-of-type .MuiDataGrid-cell': {
            borderBottom: 0,
          },
          '& .MuiDataGrid-row:nth-of-type(even):not(.Mui-selected)': {
            backgroundColor: '#fbfcfe',
          },
          '& .MuiDataGrid-row:not(.Mui-selected):hover': {
            backgroundColor: '#f1f5ff',
          },
          '& .MuiDataGrid-footerContainer': {
            borderTop: '1px solid #f1f4f9',
            width: '100%',
            overflow: 'visible',
          },
          '& .MuiTablePagination-toolbar': {
            width: '100%',
            boxSizing: 'border-box',
          },
          '& .MuiTablePagination-selectLabel': {
            display: 'block !important',
          },
          '& .MuiTablePagination-input': {
            display: 'inline-flex !important',
          },
          '& .MuiTablePagination-select': {
            paddingLeft: '4px !important',
            paddingRight: '24px !important',
          },
          '& .MuiDataGrid-overlay': {
            backgroundColor: 'transparent',
            color: '#64748b',
            fontSize: '0.84rem',
          },
          ...gridProps.sx,
        }}
      />
    </Box>
  )
}
