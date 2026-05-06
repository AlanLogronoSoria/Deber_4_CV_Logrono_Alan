// src/features/lista-proyectos/ui/ListaProyectos.tsx
import { proyectoApi } from "@entities/proyecto-tesis/api/proyectoApi";
import type { ProyectoTesis } from "@entities/proyecto-tesis/model/types";
import { ProyectoCard } from "@widgets/proyecto-card/ProyectoCard";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
} from "react-native";
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

interface Props {
  searchQuery?: string;
}

export function ListaProyectos({ searchQuery }: Props) {
  const [proyectos, setProyectos] = useState<ProyectoTesis[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const primeraEntrada = useRef(true);
  const router = useRouter();

  const cargarProyectos = useCallback(
    async (silent = false, q?: string) => {
    if (!silent) setCargando(true);
    setError(null);

    try {
        const data = q && q.trim() ? await proyectoApi.search(q.trim()) : await proyectoApi.getAll();
        setProyectos(data);
    } catch (e) {
      const mensaje = e instanceof Error ? e.message : "Error desconocido";
      setError(mensaje);
    } finally {
      if (!silent) setCargando(false);
    }
    },
    [],
  );

  useEffect(() => {
    cargarProyectos();
  }, [cargarProyectos]);


  useEffect(() => {
    cargarProyectos(true, searchQuery);
  }, [searchQuery, cargarProyectos]);

  useFocusEffect(
    useCallback(() => {
      if (primeraEntrada.current) {
        primeraEntrada.current = false;
        return;
      }

      cargarProyectos(true);
    }, [cargarProyectos]),
  );

  if (cargando)
    return (
      <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.centro}>
        <ActivityIndicator size="large" color="#1A3A5C" />
      </Animated.View>
    );

  if (error)
    return <Text style={styles.error}>Error al cargar proyectos: {error}</Text>;

  if (proyectos.length === 0)
    return <Text style={styles.vacio}>No hay proyectos registrados aún.</Text>;

  return (
    <FlatList
      data={proyectos}
      keyExtractor={(p) => p.id}
      renderItem={({ item, index }) => (
        <TouchableOpacity onPress={() => router.push(`/proyecto/${item.id}`)}>
          <ProyectoCard
            index={index}
            proyecto={item}
            onDeleted={() => cargarProyectos(true, searchQuery)}
            onEdit={() => router.push(`/proyecto/${item.id}/edit`)}
          />
        </TouchableOpacity>
      )}
      contentContainerStyle={styles.lista}
    />
  );
}

const styles = StyleSheet.create({
  lista: { padding: 16 },
  centro: { flex: 1, justifyContent: "center" },
  error: { color: "#E74C3C", textAlign: "center", padding: 20 },
  vacio: { color: "#888", textAlign: "center", padding: 40 },
});
