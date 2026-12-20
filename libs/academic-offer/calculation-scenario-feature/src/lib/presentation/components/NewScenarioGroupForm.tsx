import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type Control,
  type SubmitHandler,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { getCourseSubjects, type SubjectWithId } from '@react-front/courses-crud-feature';
import {
  useCourseOptions,
  useCreateScenarioGroup,
  useSubjectTeachers,
} from '../hooks/data-access/useScenarioQueries';

// Cada fila es una asignatura del curso: la asignatura viene fija y el profesor es obligatorio.
export const scenarioGroupSchema = z.object({
  groupName: z.string().trim().min(1, 'El nombre del grupo es obligatorio'),
  courseId: z.string().min(1, 'Elige un curso'),
  subjectAssignments: z
    .array(
      z.object({
        subjectId: z.string().min(1),
        subjectName: z.string(),
        teacherId: z.string().min(1, 'Elige un profesor para esta asignatura'),
      }),
    )
    .min(1, 'El curso no tiene asignaturas'),
});

export type ScenarioGroupFormValues = z.infer<typeof scenarioGroupSchema>;

interface NewScenarioGroupFormProps {
  scenarioId: string;
  onClose: () => void;
}

export function NewScenarioGroupForm({ scenarioId, onClose }: NewScenarioGroupFormProps) {
  const createGroup = useCreateScenarioGroup(scenarioId);
  const coursesQuery = useCourseOptions();
  const queryClient = useQueryClient();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  // Curso elegido que espera confirmación porque hay asignaciones que se borrarían.
  const [pendingCourseId, setPendingCourseId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<ScenarioGroupFormValues>({
    defaultValues: { groupName: '', courseId: '', subjectAssignments: [] },
    resolver: zodResolver(scenarioGroupSchema),
  });

  const { fields, replace } = useFieldArray({ control, name: 'subjectAssignments' });
  const courseId = useWatch({ control, name: 'courseId' });

  // Carga las asignaturas del curso y reemplaza las filas. Si falla, el curso no cambia.
  const applyCourse = async (nextCourseId: string) => {
    setLoadError(null);
    setLoadingSubjects(true);
    try {
      const subjects = await queryClient.fetchQuery({
        queryKey: ['course-subjects', nextCourseId],
        queryFn: () => getCourseSubjects(nextCourseId),
      });
      setValue('courseId', nextCourseId);
      replace(
        subjects.map((subject: SubjectWithId) => ({
          subjectId: subject.id,
          subjectName: subject.name,
          teacherId: '',
        })),
      );
    } catch {
      setLoadError('No se pudieron cargar las asignaturas del curso. Inténtalo de nuevo.');
    } finally {
      setLoadingSubjects(false);
    }
  };

  const onCourseSelect = (nextCourseId: string) => {
    if (nextCourseId === getValues('courseId')) return;
    if (fields.length > 0) {
      setPendingCourseId(nextCourseId);
      return;
    }
    void applyCourse(nextCourseId);
  };

  const onSubmit: SubmitHandler<ScenarioGroupFormValues> = async (data) => {
    setSaveError(null);
    try {
      await createGroup.mutateAsync({
        groupName: data.groupName,
        courseId: data.courseId,
        subjectAssignments: data.subjectAssignments.map(({ subjectId, teacherId }) => ({
          subjectId,
          teacherId,
        })),
      });
      onClose();
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? `No se pudo crear el grupo: ${error.message}`
          : 'No se pudo crear el grupo. Inténtalo de nuevo.',
      );
    }
  };

  const courses = coursesQuery.data?.items ?? [];
  const coursesTruncated = (coursesQuery.data?.totalElements ?? 0) > courses.length;
  const assignmentsError = errors.subjectAssignments?.root?.message ?? errors.subjectAssignments?.message;

  return (
    <Paper elevation={0} sx={{ width: '100%', maxWidth: 640, p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Nuevo grupo
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Elige el curso y asigna un profesor a cada una de sus asignaturas.
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose} aria-label="Cerrar">
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Divider sx={{ my: 2 }} />

      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Stack spacing={2}>
          <TextField
            label="Nombre del grupo *"
            fullWidth
            size="small"
            {...register('groupName')}
            error={!!errors.groupName}
            helperText={errors.groupName?.message}
          />

          <Controller
            name="courseId"
            control={control}
            render={({ field }) => (
              <TextField
                select
                label="Curso *"
                size="small"
                fullWidth
                value={field.value}
                disabled={loadingSubjects}
                onChange={(e) => onCourseSelect((e.target as unknown as { value: string }).value)}
                onBlur={field.onBlur}
                inputRef={field.ref}
                error={!!errors.courseId}
                helperText={
                  errors.courseId?.message ??
                  (coursesTruncated ? 'Solo se muestran los primeros cursos del catálogo.' : undefined)
                }
              >
                {courses.map((course) => (
                  <MenuItem key={course.id} value={course.id}>
                    {course.name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          />
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
          Asignaturas del curso
        </Typography>

        {loadingSubjects && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress size={24} />
          </Box>
        )}

        {loadError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {loadError}
          </Alert>
        )}

        {!courseId && !loadingSubjects && (
          <Typography variant="body2" color="text.secondary">
            Elige un curso para cargar sus asignaturas.
          </Typography>
        )}

        <Stack spacing={2}>
          {fields.map((field, index) => (
            <SubjectAssignmentRow
              key={field.id}
              index={index}
              control={control}
              courseId={courseId}
              subjectId={field.subjectId}
              subjectName={field.subjectName}
              teacherError={errors.subjectAssignments?.[index]?.teacherId?.message}
            />
          ))}
        </Stack>

        {assignmentsError && (
          <Typography variant="body2" color="error" sx={{ mt: 1 }}>
            {assignmentsError}
          </Typography>
        )}

        <Divider sx={{ my: 2 }} />

        {saveError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {saveError}
          </Alert>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
          <Button variant="outlined" onClick={onClose} sx={{ textTransform: 'none' }}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={createGroup.isPending || loadingSubjects}
            startIcon={createGroup.isPending ? <CircularProgress size={20} color="inherit" /> : null}
            sx={{ textTransform: 'none', boxShadow: 'none' }}
          >
            Guardar grupo
          </Button>
        </Box>
      </Box>

      <Dialog open={pendingCourseId !== null} onClose={() => setPendingCourseId(null)}>
        <DialogTitle>¿Cambiar de curso?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            El cambio de curso provocará el borrado de las asignaciones configuradas. ¿Desea continuar?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPendingCourseId(null)} sx={{ textTransform: 'none' }}>
            No
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              const nextCourseId = pendingCourseId;
              setPendingCourseId(null);
              if (nextCourseId) void applyCourse(nextCourseId);
            }}
            sx={{ textTransform: 'none', boxShadow: 'none' }}
          >
            Sí
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}

interface SubjectAssignmentRowProps {
  index: number;
  control: Control<ScenarioGroupFormValues>;
  courseId: string;
  subjectId: string;
  subjectName: string;
  teacherError?: string;
}

function SubjectAssignmentRow({
  index,
  control,
  courseId,
  subjectId,
  subjectName,
  teacherError,
}: SubjectAssignmentRowProps) {
  const teachersQuery = useSubjectTeachers(courseId, subjectId);
  const teachers = teachersQuery.data ?? [];

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={2}>
        <TextField label="Asignatura" size="small" fullWidth value={subjectName} disabled />

        <Controller
          name={`subjectAssignments.${index}.teacherId`}
          control={control}
          render={({ field }) => (
            <TextField
              select
              label="Profesor *"
              size="small"
              fullWidth
              value={field.value}
              disabled={teachersQuery.isLoading}
              onChange={(e) => field.onChange((e.target as unknown as { value: string }).value)}
              onBlur={field.onBlur}
              inputRef={field.ref}
              error={!!teacherError || teachersQuery.isError}
              helperText={
                teacherError ??
                (teachersQuery.isError
                  ? 'No se pudieron cargar los profesores de esta asignatura.'
                  : teachersQuery.isSuccess && teachers.length === 0
                    ? 'Ningún profesor está habilitado para esta asignatura.'
                    : undefined)
              }
            >
              {teachers.map((teacher) => (
                <MenuItem key={teacher.id} value={teacher.id}>
                  {teacher.firstName} {teacher.lastName}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
      </Stack>
    </Paper>
  );
}
