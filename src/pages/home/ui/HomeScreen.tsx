// src/pages/home/ui/HomeScreen.tsx
import { ListaProyectos } from '@features/lista-proyectos/ui/ListaProyectos';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

export function HomeScreen() {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 400);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <View style={styles.contenedor}>
      <View style={styles.headerRow}>
        <Text style={styles.logoText}>ESFOT · EPN</Text>
        <Text style={styles.header}>Proyectos de Tesis</Text>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Buscar proyecto por título o autor..."
        value={query}
        onChangeText={setQuery}
        placeholderTextColor="#999"
      />

      <ListaProyectos searchQuery={debounced} />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#F5F7FA' },
  headerRow: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E6EE',
  },
  logoText: { fontSize: 13, fontWeight: '800', color: '#1A3A5C' },
  header: { fontSize: 20, fontWeight: '700', color: '#1A3A5C', marginTop: 6 },
  input: {
    margin: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    backgroundColor: '#FFF',
  },
});