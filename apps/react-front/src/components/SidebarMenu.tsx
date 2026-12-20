import { Dispatch, SetStateAction, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import {
  Typography,
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  Divider,
} from '@mui/material';

import DashboardIcon from '@mui/icons-material/Dashboard';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PeopleIcon from '@mui/icons-material/People';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import SettingsIcon from '@mui/icons-material/Settings';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import CalculateIcon from '@mui/icons-material/Calculate';

interface SidebarMenuProps {
  mobileOpen: boolean;
  setMobileOpen: Dispatch<SetStateAction<boolean>>;
  onOpenAi: () => void;
}

const DRAWER_WIDTH = 250;

export function SidebarMenu({
  mobileOpen,
  setMobileOpen,
  onOpenAi,
}: SidebarMenuProps) {
  const [academicOpen, setAcademicOpen] = useState(true);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const isCourses = pathname.startsWith('/academic-offer/courses');
  const isTeachers = pathname.startsWith('/academic-offer/teachers');
  const isCalculationScenarios = pathname.startsWith('/calculation-scenarios');

  // Navegar a una ruta y cerrar el menú móvil
  const handleNavigation = (path: string) => {
    navigate(path);
    setMobileOpen(false);
  };
  const drawerContent = (
    <Box sx={{ mt: 2 }}>
      <Typography
        variant="caption"
        sx={{
          px: 3,
          color: 'text.secondary',
          fontWeight: 600,
          letterSpacing: 1,
        }}
      >
        MENÚ PRINCIPAL
      </Typography>

      <List>
        {/* DASHBOARD */}
        <ListItemButton>
          <ListItemIcon>
            <DashboardIcon />
          </ListItemIcon>

          <ListItemText primary="Dashboard" />
        </ListItemButton>

        {/* OFERTA ACADÉMICA */}
        <ListItemButton onClick={() => setAcademicOpen(!academicOpen)}>
          <ListItemIcon>
            <MenuBookIcon />
          </ListItemIcon>

          <ListItemText primary="Oferta académica" />

          {academicOpen ? <ExpandMoreIcon /> : <ChevronRightIcon />}
        </ListItemButton>

        {/* SUBMENÚS */}
        <Collapse in={academicOpen} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {/* CURSOS */}
            <ListItemButton
              sx={{ pl: 5 }}
              selected={isCourses}
              onClick={() => handleNavigation('/academic-offer/courses')}
            >
              <ListItemText primary="Cursos" />
            </ListItemButton>

            {/* PROFESORES */}
            <ListItemButton
              sx={{ pl: 5 }}
              selected={isTeachers}
              onClick={() => handleNavigation('/academic-offer/teachers')}
            >
              <ListItemIcon sx={{ minWidth: 35 }}>
                <PeopleIcon fontSize="small" />
              </ListItemIcon>

              <ListItemText primary="Profesores" />
            </ListItemButton>
          </List>
        </Collapse>

        {/* ESCENARIO DE CÁLCULO */}
        <ListItemButton
          selected={isCalculationScenarios}
          onClick={() => handleNavigation('/calculation-scenarios')}
        >
          <ListItemIcon>
            <CalculateIcon />
          </ListItemIcon>

          <ListItemText primary="Escenario de cálculo" />
        </ListItemButton>

        <Divider sx={{ my: 2 }} />

        {/* CONFIGURACIÓN */}
        <ListItemButton>
          <ListItemIcon>
            <SettingsIcon />
          </ListItemIcon>

          <ListItemText primary="Configuración" />
        </ListItemButton>

        <Divider sx={{ my: 2 }} />

        {/* ABRIR AI */}
        <ListItemButton onClick={onOpenAi}>
          <ListItemIcon>
            <SmartToyIcon />
          </ListItemIcon>

          <ListItemText primary="Abrir AI" />
        </ListItemButton>
      </List>
    </Box>
  );
  return (
    <Box
      component="nav"
      sx={{
        width: { md: DRAWER_WIDTH },
        flexShrink: { md: 0 },
      }}
    >
      {/* DRAWER MÓVIL */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* DRAWER ESCRITORIO */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },

          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            top: '64px',
            height: 'calc(100% - 64px)',
            borderRight: '1px solid #E5E7EB',
            bgcolor: '#FFFFFF',
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}
