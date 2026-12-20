import { Box, Paper, Stack, Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import type { ScenarioGroup } from '../../domain/entities/scenario';

interface ScenarioGroupsTableProps {
  groups: ScenarioGroup[];
  loading?: boolean;
}

const columns: GridColDef<ScenarioGroup>[] = [
  { field: 'name', headerName: 'Nombre del grupo', minWidth: 180, flex: 1 },
  {
    field: 'course',
    headerName: 'Curso',
    minWidth: 180,
    flex: 1,
    valueGetter: (_value, row) => row.course?.name ?? '',
  },
  {
    field: 'subjectAssignments',
    headerName: 'Asignaturas',
    minWidth: 300,
    flex: 2,
    sortable: false,
    renderCell: (params) => {
      const assignments = params.row.subjectAssignments ?? [];
      if (assignments.length === 0) {
        return <Typography variant="body2" color="text.secondary">Sin asignaturas</Typography>;
      }
      // Declaración anidada: cada grupo lista sus asignaciones asignatura – profesor.
      return (
        <Stack spacing={0.25} sx={{ py: 1 }}>
          {assignments.map((assignment) => (
            <Typography key={`${assignment.subject.id}-${assignment.teacher.id}`} variant="body2">
              {assignment.subject.name} – {assignment.teacher.name}
            </Typography>
          ))}
        </Stack>
      );
    },
  },
];

export function ScenarioGroupsTable({ groups, loading }: ScenarioGroupsTableProps) {
  return (
    <Paper elevation={0} sx={{ width: '100%', border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Listado de grupos
        </Typography>
      </Box>

      <DataGrid
        rows={groups}
        columns={columns}
        loading={loading}
        getRowHeight={() => 'auto'}
        disableRowSelectionOnClick
        autoHeight
        pageSizeOptions={[5, 10, 25]}
        initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
        localeText={{ noRowsLabel: 'Este escenario no tiene grupos todavía' }}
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
