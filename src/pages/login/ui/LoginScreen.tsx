// src/pages/login/ui/LoginScreen.tsx
import useAuth from '@features/auth/model/useAuth';
import Button from '@shared/ui/Button';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, View } from 'react-native';

// Removed uniwind call to avoid runtime error; use local styles instead

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loadingLocal, setLoadingLocal] = useState(false);
  const router = useRouter();
  const { signIn } = useAuth();

  const handleLogin = async () => {
    setLoadingLocal(true);
    try {
      const res = await signIn(email.trim(), password);
      // Si la respuesta incluye sesión, redirigimos al root '/'
      if (res && res.session) router.replace('/');
      else router.replace('/');
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'No se pudo iniciar sesión');
    } finally {
      setLoadingLocal(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Iniciar sesión</Text>

      <Text style={styles.label}>Correo</Text>
      <TextInput
        style={styles.input}
        placeholder="tucorreo@ejemplo.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        placeholderTextColor="#999"
      />

      <Text style={styles.label}>Contraseña</Text>
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholderTextColor="#999"
      />

      <Button onPress={handleLogin} disabled={loadingLocal || !email || !password} style={{ marginTop: 16 } as any}>
        {loadingLocal ? <ActivityIndicator color="#fff" /> : 'Entrar'}
      </Button>
    </View>
  );
}

export default LoginScreen;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#F5F7FA' },
  title: { fontSize: 22, fontWeight: '700', color: '#1A3A5C', marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 13, color: '#444', marginTop: 10, marginBottom: 6 },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#DDE2E8',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1A1A1A',
    marginBottom: 6,
  },
});