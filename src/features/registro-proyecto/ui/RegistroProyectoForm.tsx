// src/features/registro-proyecto/ui/RegistroProyectoForm.tsx
import type { CreateProyectoDto, EstadoProyecto } from '@entities/proyecto-tesis/model/types';
import * as DocumentPicker from 'expo-document-picker';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Alert,
  Platform,
  TextInput as RNTextInput,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { createProyecto, updateProyecto } from '../api/createProyecto';
import { uploadDocumento } from '../api/uploadDocumento';

// Valor inicial del formulario
const FORM_INICIAL: CreateProyectoDto = {
  titulo: '',
  descripcion: '',
  autores: '',
  tutor_docente: '',
  tecnologias_utilizadas: '',
  fecha_inicio: '',
  fecha_fin: '',
  repositorio_github: '',
  estado: 'En Progreso',
};

const ESTADOS: EstadoProyecto[] = ['En Progreso', 'Completado', 'Suspendido'];

interface Props {
  onSuccess?: () => void;
  initialValues?: Partial<CreateProyectoDto>;
  proyectoId?: string;
}

type CampoProps = {
  label: string;
  campo: keyof CreateProyectoDto;
  placeholder: string;
  value: string;
  error?: string;
  onChangeText: (valor: string) => void;
  multiline?: boolean;
  keyboardType?: 'default' | 'url';
  shake?: boolean;
};

type ArchivoPdf = { uri: string; name?: string; mimeType?: string } | null;

const AnimatedTextInput = React.forwardRef<RNTextInput, any>(({ style, shake, ...props }, ref) => {
  const focus = useSharedValue(0);
  const shakeX = useSharedValue(0);

  React.useEffect(() => {
    if (shake) {
      shakeX.value = withSequence(
        withTiming(-8, { duration: 50 }),
        withTiming(8, { duration: 50 }),
        withTiming(-6, { duration: 50 }),
        withTiming(6, { duration: 50 }),
        withTiming(0, { duration: 50 }),
      );
    }
  }, [shake, shakeX]);

  const aStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(focus.value, [0, 1], ['#DDE2E8', '#2E6DA4']),
    borderWidth: withTiming(focus.value ? 1.8 : 1),
    borderRadius: 8,
    backgroundColor: '#fff',
    transform: [{ translateX: shakeX.value }],
  }));

  return (
    <Animated.View style={[aStyle]}>
      <RNTextInput
        ref={ref}
        onFocus={() => {
          focus.value = withTiming(1);
          if (props.onFocus) props.onFocus();
        }}
        onBlur={() => {
          focus.value = withTiming(0);
          if (props.onBlur) props.onBlur();
        }}
        style={[styles.input, style, { borderWidth: 0 }]}
        {...props}
      />
    </Animated.View>
  );
});

function Campo({ label, campo, placeholder, value, error, onChangeText, multiline = false, keyboardType = 'default', shake = false }: CampoProps) {
  return (
    <View style={styles.campoContenedor}>
      <Text style={styles.etiqueta}>{label}</Text>
      <AnimatedTextInput
        placeholder={placeholder}
        placeholderTextColor="#999"
        value={value}
        onChangeText={onChangeText}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'url' ? 'none' : 'sentences'}
        // shake is controlled by parent via Campo's campo prop + parent state
        shake={shake}
      />
      {error ? <Text style={styles.textoError}>{error}</Text> : null}
    </View>
  );
}

export function RegistroProyectoForm({ onSuccess, initialValues, proyectoId }: Props) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateProyectoDto>({ defaultValues: { ...FORM_INICIAL, ...(initialValues || {}) } });

  const [archivoPdf, setArchivoPdf] = useState<ArchivoPdf>(null);
  const [uploading, setUploading] = useState(false);
  const [shakeField, setShakeField] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialValues) reset({ ...FORM_INICIAL, ...initialValues });
  }, [initialValues, reset]);

  const seleccionarDocumento = async () => {
    try {
      const res: any = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });

      // Manejar distintos shapes: { assets: [...] } o { uri, name }
      let file: any = null;
      if (res && Array.isArray(res.assets) && res.assets.length > 0) file = res.assets[0];
      else if (res && res.type === 'success') file = res;

      if (file && file.uri) {
        setArchivoPdf({ uri: file.uri, name: file.name || file.fileName || String(file.uri).split('/').pop(), mimeType: file.mimeType || file.type || 'application/pdf' });
      }
    } catch (e) {
      Alert.alert('Error', 'No se pudo seleccionar el documento');
    }
  };

  const handleGuardar = async (data: CreateProyectoDto) => {
    try {
      const payload: any = { ...data };

      if (archivoPdf) {
        setUploading(true);
        try {
          const url = await uploadDocumento(archivoPdf.uri, archivoPdf.name);
          payload.url_documento = url;
        } catch (e) {
          Alert.alert('Error', 'No se pudo subir el documento. Intenta de nuevo.');
          setUploading(false);
          return;
        } finally {
          setUploading(false);
        }
      }

      if (proyectoId) {
        await updateProyecto(proyectoId, payload as any);
        Alert.alert('¡Éxito!', 'Proyecto actualizado correctamente.', [
          { text: 'OK', onPress: () => onSuccess?.() },
        ]);
      } else {
        await createProyecto(payload as CreateProyectoDto);
        Alert.alert('¡Éxito!', 'Proyecto de tesis registrado correctamente.', [
          {
            text: 'OK',
            onPress: () => {
              reset(FORM_INICIAL);
              setArchivoPdf(null);
              onSuccess?.();
            },
          },
        ]);
      }
    } catch (error) {
      Alert.alert(
        'Error',
        proyectoId ? 'No se pudo actualizar el proyecto. Intenta de nuevo.' : 'No se pudo guardar el proyecto. Verifica tu conexión.',
      );
    }
  };

  const handleInvalid = (errs: any) => {
    const keys = Object.keys(errs || {});
    if (keys.length > 0) {
      const first = keys[0];
      setShakeField(first);
      setTimeout(() => setShakeField(null), 700);
    }
  };

  return (
    <ScrollView style={styles.contenedor} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Text style={styles.titulo}>{proyectoId ? 'Editar Proyecto de Tesis' : 'Nuevo Proyecto de Tesis'}</Text>
      <Text style={styles.subtitulo}>ESFOT — Tecnología Superior en Desarrollo de Software</Text>

      <Controller control={control} name="titulo" rules={{ required: 'El título es obligatorio' }} render={({ field: { onChange, value } }) => (
        <Campo label="Título del Proyecto *" campo="titulo" placeholder="Ej: Sistema de gestión de inventarios para PYMES" value={value} error={errors.titulo?.message} onChangeText={onChange} shake={shakeField === 'titulo'} />
      )} />

      <Controller control={control} name="descripcion" render={({ field: { onChange, value } }) => (
        <Campo label="Descripción" campo="descripcion" placeholder="Describe brevemente el objetivo del proyecto..." value={value} error={errors.descripcion?.message} onChangeText={onChange} multiline shake={shakeField === 'descripcion'} />
      )} />

      <Controller control={control} name="autores" rules={{ required: 'Ingresa al menos un autor' }} render={({ field: { onChange, value } }) => (
        <Campo label="Autores * (separa con comas)" campo="autores" placeholder="Ej: Ana Torres, Luis Pérez" value={value} error={errors.autores?.message} onChangeText={onChange} shake={shakeField === 'autores'} />
      )} />

      <Controller control={control} name="tutor_docente" rules={{ required: 'El tutor docente es obligatorio' }} render={({ field: { onChange, value } }) => (
        <Campo label="Tutor Docente *" campo="tutor_docente" placeholder="Ej: Ing. Juan Carlos Gonzalez Msc." value={value} error={errors.tutor_docente?.message} onChangeText={onChange} shake={shakeField === 'tutor_docente'} />
      )} />

      <Controller control={control} name="tecnologias_utilizadas" rules={{ required: 'Especifica las tecnologías' }} render={({ field: { onChange, value } }) => (
        <Campo label="Tecnologías Utilizadas * (separa con comas)" campo="tecnologias_utilizadas" placeholder="Ej: React Native, Node.js, PostgreSQL, AWS" value={value} error={errors.tecnologias_utilizadas?.message} onChangeText={onChange} shake={shakeField === 'tecnologias_utilizadas'} />
      )} />

      <Controller control={control} name="fecha_inicio" rules={{ required: 'La fecha de inicio es obligatoria', pattern: { value: /^\d{4}-\d{2}-\d{2}$/, message: 'Formato: AAAA-MM-DD' } }} render={({ field: { onChange, value } }) => (
        <Campo label="Fecha de Inicio * (AAAA-MM-DD)" campo="fecha_inicio" placeholder="Ej: 2025-03-01" value={value} error={errors.fecha_inicio?.message} onChangeText={onChange} shake={shakeField === 'fecha_inicio'} />
      )} />

      <Controller control={control} name="fecha_fin" rules={{ pattern: { value: /^\d{4}-\d{2}-\d{2}$/, message: 'Formato: AAAA-MM-DD' } }} render={({ field: { onChange, value } }) => (
        <Campo label="Fecha de Fin (AAAA-MM-DD)" campo="fecha_fin" placeholder="Ej: 2025-12-31 (dejar vacío si está en progreso)" value={value ?? ''} error={errors.fecha_fin?.message} onChangeText={onChange} shake={shakeField === 'fecha_fin'} />
      )} />

      <Controller control={control} name="repositorio_github" rules={{ validate: (v) => !v || /^https?:\/\/.+/.test(v) || 'Debe ser una URL válida' }} render={({ field: { onChange, value } }) => (
        <Campo label="Repositorio GitHub" campo="repositorio_github" placeholder="https://github.com/usuario/repositorio" value={value ?? ''} error={errors.repositorio_github?.message} onChangeText={onChange} keyboardType="url" shake={shakeField === 'repositorio_github'} />
      )} />

      {/* Selector de Estado */}
      <Controller control={control} name="estado" rules={{ required: true }} render={({ field: { onChange, value } }) => (
        <View style={styles.campoContenedor}>
          <Text style={styles.etiqueta}>Estado del Proyecto</Text>
          <View style={styles.estadoContenedor}>
            {ESTADOS.map((est) => (
              <TouchableOpacity key={est} style={[styles.estadoBoton, value === est && styles.estadoBotonActivo]} onPress={() => onChange(est)}>
                <Text style={[styles.estadoTexto, value === est && styles.estadoTextoActivo]}>{est}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )} />

      {/* Selección de PDF */}
      <View style={styles.campoContenedor}>
        <Text style={styles.etiqueta}>Documento (PDF)</Text>
        <TouchableOpacity style={styles.selectorBoton} onPress={seleccionarDocumento}>
          <Text style={styles.selectorTexto}>{archivoPdf ? archivoPdf.name : 'Seleccionar PDF'}</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[styles.botonGuardar, (isSubmitting || uploading) && styles.botonDeshabilitado]} onPress={handleSubmit(handleGuardar, handleInvalid)} disabled={isSubmitting || uploading}>
        {(isSubmitting || uploading) ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.botonTexto}>Registrar Proyecto</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

// ── ESTILOS ──────────────────────────────────────────────────
const AZUL = '#1A3A5C';
const AZUL_CLARO = '#2E6DA4';

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#F5F7FA' },
  scroll: { padding: 20, paddingBottom: 40 },
  titulo: { fontSize: 22, fontWeight: '700', color: AZUL, marginBottom: 4 },
  subtitulo: { fontSize: 13, color: '#666', marginBottom: 24 },
  campoContenedor: { marginBottom: 16 },
  etiqueta: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6 },
  input: {
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 10,
    fontSize: 15,
    color: '#1A1A1A',
  },
  inputMultiline: { height: 80, textAlignVertical: 'top', paddingTop: 10 },
  inputError: { borderColor: '#E74C3C', borderWidth: 1.5 },
  textoError: { color: '#E74C3C', fontSize: 12, marginTop: 4 },
  estadoContenedor: { flexDirection: 'row', gap: 10 },
  estadoBoton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DDE2E8',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  estadoBotonActivo: { backgroundColor: AZUL_CLARO, borderColor: AZUL_CLARO },
  estadoTexto: { fontSize: 13, color: '#555' },
  estadoTextoActivo: { color: '#fff', fontWeight: '700' },
  selectorBoton: { paddingVertical: 12, paddingHorizontal: 14, borderRadius: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#DDE2E8' },
  selectorTexto: { color: '#444' },
  botonGuardar: { backgroundColor: AZUL, borderRadius: 10, paddingVertical: 16, alignItems: 'center', marginTop: 10 },
  botonDeshabilitado: { opacity: 0.6 },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
});