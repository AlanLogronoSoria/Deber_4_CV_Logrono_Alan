import { proyectoApi } from '@entities/proyecto-tesis/api/proyectoApi';
import type { ProyectoTesis } from '@entities/proyecto-tesis/model/types';
import { ProyectoCard } from '@widgets/proyecto-card/ProyectoCard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export default function ProyectoDetalle() {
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

  return (
    <View style={styles.contenedor}>
      <ProyectoCard
        proyecto={proyecto}
        onDeleted={() => router.back()}
        onEdit={() => router.push(`/proyecto/${id}/edit`)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#F5F7FA', padding: 16 },
  centro: { flex: 1, justifyContent: 'center' },
  error: { color: '#E74C3C', padding: 16 },
});
