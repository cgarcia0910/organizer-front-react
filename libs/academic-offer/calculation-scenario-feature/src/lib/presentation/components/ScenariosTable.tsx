import { Box, Paper, Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import type { Scenario } from '../../domain/entities/scenario';

interface ScenariosTableProps {
  scenarios: Scenario[];
  loading?: boolean;
}

const columns: GridColDef<Scenario>[] = [
  { field: 'name', headerName: 'Nombre', minWidth: 220, flex: 1 },
  { field: 'description', headerName: 'Descripción', minWidth: 300, flex: 2 },
];

export function ScenariosTable({ scenarios, loading }: ScenariosTableProps) {
  const navigate = useNavigate();

  return (
    <Paper
      elevation={0}
      sx={{ width: '100%', border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}
    >
      <Box sx={{ p: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          Listado de escenarios
        </Typography>
      </Box>

      <DataGrid
        rows={scenarios}
        columns={columns}
        loading={loading}
        disableRowSelectionOnClick
        autoHeight
        pageSizeOptions={[5, 10, 25]}
        initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
        onRowClick={(params) => navigate(`/calculation-scenarios/${params.row.id}`)}
        localeText={{ noRowsLabel: 'No hay escenarios todavía' }}
        sx={{
          border: 0,
          '& .MuiDataGrid-columnHeaders': { bgcolor: 'action.hover' },
          '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 600 },
          '& .MuiDataGrid-row': { cursor: 'pointer' },
          '& .MuiDataGrid-footerContainer': { borderTop: '1px solid', borderColor: 'divider' },
        }}
      />
    </Paper>
  );
}
