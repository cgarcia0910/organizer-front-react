import { useMemo } from 'react';
import { Box, Paper, Stack, Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { formatParamValue, type ScenarioRule } from '../../domain/entities/rule-params';

interface ScenarioRulesTableProps {
  rules: ScenarioRule[];
  loading?: boolean;
  /** id de profesor → nombre, para mostrar los parámetros TEACHER_SELECTOR. */
  teacherNames?: Record<string, string>;
}

const buildColumns = (teacherNames: Record<string, string>): GridColDef<ScenarioRule>[] => [
  { field: 'name', headerName: 'Nombre', minWidth: 180, flex: 1 },
  { field: 'ruleType', headerName: 'Tipo', minWidth: 100 },
  { field: 'ruleEntity', headerName: 'Entidad', minWidth: 160 },
  {
    field: 'params',
    headerName: 'Parámetros',
    minWidth: 300,
    flex: 2,
    sortable: false,
    renderCell: (cell) => {
      const params = cell.row.params ?? [];
      if (params.length === 0) {
        return <Typography variant="body2" color="text.secondary">Sin parámetros</Typography>;
      }
      return (
        <Stack spacing={0.25} sx={{ py: 1 }}>
          {params.map((param) => (
            <Typography key={param.paramId} variant="body2">
              {param.name}: {formatParamValue(param.paramType, param.value, teacherNames)}
            </Typography>
          ))}
        </Stack>
      );
    },
  },
];

export function ScenarioRulesTable({ rules, loading, teacherNames = {} }: ScenarioRulesTableProps) {
  const columns = useMemo(() => buildColumns(teacherNames), [teacherNames]);
  return (
    <Paper elevation={0} sx={{ width: '100%', border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Listado de reglas
        </Typography>
      </Box>

      <DataGrid
        rows={rules}
        columns={columns}
        loading={loading}
        getRowHeight={() => 'auto'}
        disableRowSelectionOnClick
        autoHeight
        pageSizeOptions={[5, 10, 25]}
        initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
        localeText={{ noRowsLabel: 'Este escenario no tiene reglas todavía' }}
        sx={{
          border: 0,
          '& .MuiDataGrid-columnHeaders': { bgcolor: 'action.hover' },
          '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 600 },
          '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center' },
          '& .MuiDataGrid-footerContainer': { borderTop: '1px solid', borderColor: 'divider' },
        }}
      />
    </Paper>
  );
}
