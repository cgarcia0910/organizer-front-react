import { useState } from 'react';

import { Box, CssBaseline, Paper } from '@mui/material';

import { LoginAppBar } from '../components/LoginAppBar';
import { SidebarMenu } from '../components/SidebarMenu';
import { AiSidePanel } from '../components/AiSidePanel';
import { CoursesPage } from '@react-front/courses-crud-feature';
import { TeachersPage } from '@react-front/teacher-crud-feature';
import {
  CalculationScenariosPage,
  CalculationScenarioDetailPage,
} from '@react-front/calculation-scenario-feature';
import { Route, Routes, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@react-front/login-feature';

export function Dashboard() {
  // const [academicOpen, setAcademicOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <CssBaseline />

      {/* ================================= */}
      {/* BARRA SUPERIOR */}
      {/* ================================= */}

      <LoginAppBar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* ================================= */}
      {/* MENÚ LATERAL */}
      {/* ================================= */}

      <SidebarMenu
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onOpenAi={() => setAiOpen(true)}
      />

      {/* ================================= */}
      {/* CONTENIDO PRINCIPAL + PANEL IA */}
      {/* ================================= */}

      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          component="main"
          sx={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            p: { xs: 2, md: 4 },
            mt: '64px',
            bgcolor: '#F5F7FA',
          }}
        >
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 2,
              border: '1px solid #E5E7EB',
              minHeight: 250,
            }}
          >
            <Routes>
              <Route element={<ProtectedRoute />}>
                <Route
                  path="/academic-offer/courses"
                  element={<CoursesPage />}
                />
                <Route
                  path="/academic-offer/teachers"
                  element={<TeachersPage />}
                />
                <Route
                  path="/calculation-scenarios"
                  element={<CalculationScenariosPage />}
                />
                <Route
                  path="/calculation-scenarios/:scenarioId"
                  element={<CalculationScenarioDetailPage />}
                />
                <Route
                  path="*"
                  element={<Navigate to="/academic-offer/courses" replace />}
                />
              </Route>
            </Routes>
          </Paper>
        </Box>

        <AiSidePanel open={aiOpen} onClose={() => setAiOpen(false)} />
      </Box>
    </Box>
  );
}
