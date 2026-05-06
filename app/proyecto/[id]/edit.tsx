import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';
import type { ProyectoTesis } from '@entities/proyecto-tesis/model/types';
import { RegistroProyectoForm } from '@features/registro-proyecto/ui/RegistroProyectoForm';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function EditarProyectoScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [proyecto, setProyecto] = useState<ProyectoTesis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function cargar() {
      if (!id) {
        setError('ID inválido');
        setLoading(false);
        return;
      }

      try {
        const data = await proyectoApi.getById(String(id));
        setProyecto(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Error desconocido');
      } finally {
        setLoading(false);
      }
    }

    cargar();
  }, [id]);

  if (loading) return <ActivityIndicator style={styles.centro} />;
  if (error) return <Text style={styles.error}>Error: {error}</Text>;
  if (!proyecto) return <Text style={styles.error}>Proyecto no encontrado.</Text>;

  // Map ProyectoTesis -> CreateProyectoDto (omit id and created_at)
  const initialValues = {
    titulo: proyecto.titulo,
    descripcion: proyecto.descripcion,
    autores: proyecto.autores,
    tutor_docente: proyecto.tutor_docente,
    tecnologias_utilizadas: proyecto.tecnologias_utilizadas,
    fecha_inicio: proyecto.fecha_inicio,
    fecha_fin: proyecto.fecha_fin ?? undefined,
    repositorio_github: proyecto.repositorio_github ?? undefined,
    estado: proyecto.estado,
  };

  return (
    <View style={styles.contenedor}>
      <RegistroProyectoForm
        initialValues={initialValues}
        proyectoId={String(id)}
        onSuccess={() => router.replace(`/proyecto/${id}`)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#F5F7FA' },
  centro: { flex: 1, justifyContent: 'center' },
  error: { color: '#E74C3C', padding: 16 },
});
