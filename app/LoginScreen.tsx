
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';


export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      console.log('Enviando login...');
      const response = await fetch('https://api-express-mysql-taupe.vercel.app/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      console.log('Respuesta recibida:', response.status);
      const data = await response.json();
      console.log('Data:', data);
      const token = data?.token || data?.data?.token;
      const userInfo = data?.user || data?.data?.user;
      if (response.ok && token && userInfo) {
        await AsyncStorage.setItem('authToken', token);
        await AsyncStorage.setItem('userInfo', JSON.stringify(userInfo));
        navigation.replace('Dashboard');
      } else {
        setError(`Error ${response.status}: ${data.message || 'Credenciales incorrectas'}`);
      }
    } catch (err) {
      setError('No se pudo conectar con el servidor: ' + (err?.message || err));
      console.log('Error en login:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.bg}>
      {/* Fondo decorativo de huellitas */}
      <View style={styles.pawBg} pointerEvents="none">
        {[...Array(18)].map((_, i) => (
          <View key={i} style={[styles.paw, {
            top: Math.random() * 700,
            left: Math.random() * 350,
            opacity: 0.12 + Math.random() * 0.08
          }]} />
        ))}
      </View>
      <View style={styles.container}>
        <View style={styles.card}>
          {/* Logo y título */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <View style={styles.logoBox}>
              <Text style={styles.logoPlus}>+</Text>
            </View>
            <Text style={styles.brand}>Patitas{"\n"}Felices</Text>
          </View>
          <Text style={styles.subtitle}>Dashboard de Administración</Text>
          {/* Inputs */}
          <View style={styles.inputBox}>
            <TextInput
              style={styles.input}
              placeholder="Ingresa tu correo electronico"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor="#bdbdbd"
            />
          </View>
          <View style={styles.inputBox}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Ingresa tu contraseña"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholderTextColor="#bdbdbd"
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Text style={{ fontSize: 18, color: '#bdbdbd', marginLeft: 8 }}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>
          {/* Enlaces */}
          <TouchableOpacity onPress={() => {}} style={{ alignSelf: 'flex-end', marginBottom: 8 }}>
            <Text style={styles.link}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>
          {/* Botón */}
          <TouchableOpacity
            style={[styles.button, loading && { backgroundColor: '#7bbd97' }]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Iniciar Sesión</Text>}
          </TouchableOpacity>
          {/* Error */}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {/* Registro */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 16 }}>
            <Text style={{ color: '#222' }}>¿No tienes una cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.replace('Register')}>
              <Text style={styles.register}>Regístrate</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#FFF9E6' },
  pawBg: { position: 'absolute', width: '100%', height: '100%', zIndex: 0 },
  paw: { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: '#C9A8D4' },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  card: { backgroundColor: '#fff', padding: 32, borderRadius: 24, shadowColor: '#C9A8D4', shadowOpacity: 0.15, shadowRadius: 16, elevation: 8, width: '92%', maxWidth: 420, alignItems: 'stretch' },
  logoBox: { width: 38, height: 38, backgroundColor: '#fff', borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 8, shadowColor: '#C9A8D4', shadowOpacity: 0.2, shadowRadius: 4, elevation: 2 },
  logoPlus: { color: '#FF6B6B', fontSize: 32, fontWeight: 'bold', marginTop: -2 },
  brand: { fontSize: 32, fontWeight: 'bold', color: '#FF6B6B', lineHeight: 36 },
  subtitle: { fontSize: 16, color: '#9BCDB0', marginBottom: 18, textAlign: 'left', fontWeight: '500' },
  inputBox: { marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#9BCDB0', borderRadius: 8, padding: 12, backgroundColor: '#fff', fontSize: 16 },
  button: { backgroundColor: '#9BCDB0', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8, shadowColor: '#9BCDB0', shadowOpacity: 0.15, shadowRadius: 8, elevation: 2 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  error: { color: 'red', marginTop: 16, textAlign: 'center', fontWeight: 'bold' },
  link: { color: '#9BCDB0', fontWeight: '500', fontSize: 14 },
  register: { color: '#FF6B6B', fontWeight: 'bold', fontSize: 15 },
});
