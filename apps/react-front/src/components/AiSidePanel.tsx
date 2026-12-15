import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

import { Box, IconButton, Stack, Typography } from '@mui/material';

import CloseIcon from '@mui/icons-material/Close';

import { AiChat } from '@react-front/ai';

interface AiSidePanelProps {
  open: boolean;
  onClose: () => void;
}

const MIN_HEIGHT = 120;
const DEFAULT_RATIO = 0.25;
const MAX_RATIO = 0.8;

function clampHeight(value: number): number {
  const max = window.innerHeight * MAX_RATIO;
  return Math.min(Math.max(value, MIN_HEIGHT), max);
}

export function AiSidePanel({ open, onClose }: AiSidePanelProps) {
  // La altura vuelve al 25% cada vez que el panel se abre (no se persiste).
  const [height, setHeight] = useState(() =>
    Math.round(window.innerHeight * DEFAULT_RATIO),
  );
  const dragRef = useRef<{ startY: number; startHeight: number } | null>(null);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      // Arrastrar hacia arriba aumenta el alto.
      const delta = drag.startY - event.clientY;
      setHeight(clampHeight(drag.startHeight + delta));
    };
    const onUp = () => {
      dragRef.current = null;
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  if (!open) return null;

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = { startY: event.clientY, startHeight: height };
  };

  return (
    <Box
      component="aside"
      style={{ height }}
      sx={{
        position: 'relative',
        flexShrink: 0,
        width: '100%',
        bgcolor: '#FFFFFF',
        borderTop: '1px solid #E5E7EB',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Barra de redimensionado en el borde superior */}
      <Box
        role="separator"
        aria-orientation="horizontal"
        aria-label="Redimensionar asistente"
        onPointerDown={startDrag}
        sx={{
          position: 'absolute',
          top: -3,
          left: 0,
          right: 0,
          height: 6,
          cursor: 'row-resize',
        }}
      />

      <Stack
        direction="row"
        sx={{
          px: 2,
          py: 1,
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #E5E7EB',
        }}
      >
        <Typography variant="subtitle1" fontWeight={600}>
          Asistente
        </Typography>
        <IconButton
          aria-label="Cerrar asistente"
          onClick={onClose}
          size="small"
        >
          <CloseIcon />
        </IconButton>
      </Stack>

      <Box
        sx={{
          p: 2,
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <AiChat />
      </Box>
    </Box>
  );
}

export default AiSidePanel;
