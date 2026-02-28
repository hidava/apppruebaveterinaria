import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function RegisterScreen({ navigation }) {
  const [formData, setFormData] = useState({
    nombre: '',
    apellido: '',
    email: '',
    cedula: '',
    telefono: '',
    direccion: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    setError('');
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch('https://api-express-mysql-taupe.vercel.app/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: formData.nombre,
          apellido: formData.apellido,
          email: formData.email,
          cedula: formData.cedula,
          telefono: formData.telefono,
          direccion: formData.direccion,
          password: formData.password
        })
      });
      const data = await response.json();
      if (response.ok && (data.success || data.message === 'Usuario registrado correctamente.')) {
        Alert.alert('¡Registro exitoso!', 'Ahora puedes iniciar sesión.', [
          { text: 'OK', onPress: () => navigation.replace('Login') }
        ]);
      } else {
        setError(data.message || 'Error al registrar.');
      }
    } catch (err) {
      setError('No se pudo conectar con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.bg} keyboardShouldPersistTaps="handled">
      <View style={styles.container}>
        <View style={styles.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <View style={styles.logoBox}>
              <Text style={styles.logoPlus}>+</Text>
            </View>
            <Text style={styles.brand}>Patitas{"\n"}Felices</Text>
          </View>
          <Text style={styles.subtitle}>Crea tu cuenta de administrador</Text>
          <Text style={styles.desc}>Completa los datos para habilitar el acceso al sistema.</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <View style={styles.row}>
            <TextInput style={styles.input} placeholder="Ingresa tu nombre" value={formData.nombre} onChangeText={v => handleChange('nombre', v)} />
            <TextInput style={styles.input} placeholder="Ingresa tu apellido" value={formData.apellido} onChangeText={v => handleChange('apellido', v)} />
          </View>
          <TextInput style={styles.input} placeholder="Ingresa tu correo electrónico" value={formData.email} onChangeText={v => handleChange('email', v)} keyboardType="email-address" autoCapitalize="none" />
          <View style={styles.row}>
            <TextInput style={styles.input} placeholder="Ingresa tu cédula" value={formData.cedula} onChangeText={v => handleChange('cedula', v)} keyboardType="numeric" />
            <TextInput style={styles.input} placeholder="Ingresa tu teléfono" value={formData.telefono} onChangeText={v => handleChange('telefono', v)} keyboardType="phone-pad" />
          </View>
          <TextInput style={styles.input} placeholder="Ingresa tu dirección" value={formData.direccion} onChangeText={v => handleChange('direccion', v)} />
          <View style={styles.row}>
            <TextInput style={styles.input} placeholder="Ingresa tu contraseña" value={formData.password} onChangeText={v => handleChange('password', v)} secureTextEntry />
            <TextInput style={styles.input} placeholder="Ingresa tu confirmar contraseña" value={formData.confirmPassword} onChangeText={v => handleChange('confirmPassword', v)} secureTextEntry />
          </View>
          <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Registrar Cuenta</Text>}
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 16 }}>
            <Text style={{ color: '#222' }}>¿Ya tienes una cuenta? </Text>
            <TouchableOpacity onPress={() => navigation.replace('Login')}>
              <Text style={styles.register}>Iniciar Sesión</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bg: { flexGrow: 1, backgroundColor: '#FFF9E6', justifyContent: 'center' },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 32 },
  card: { backgroundColor: '#fff', padding: 32, borderRadius: 24, shadowColor: '#C9A8D4', shadowOpacity: 0.15, shadowRadius: 16, elevation: 8, width: '96%', maxWidth: 500, alignItems: 'stretch' },
  logoBox: { width: 38, height: 38, backgroundColor: '#fff', borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginRight: 8, shadowColor: '#C9A8D4', shadowOpacity: 0.2, shadowRadius: 4, elevation: 2 },
  logoPlus: { color: '#FF6B6B', fontSize: 32, fontWeight: 'bold', marginTop: -2 },
  brand: { fontSize: 32, fontWeight: 'bold', color: '#FF6B6B', lineHeight: 36 },
  subtitle: { fontSize: 16, color: '#9BCDB0', marginBottom: 4, textAlign: 'left', fontWeight: '500' },
  desc: { fontSize: 14, color: '#888', marginBottom: 18, textAlign: 'left' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  input: { borderWidth: 1, borderColor: '#9BCDB0', borderRadius: 8, padding: 12, backgroundColor: '#fff', fontSize: 16, marginBottom: 12, flex: 1, marginRight: 8 },
  button: { backgroundColor: '#9BCDB0', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 8, shadowColor: '#9BCDB0', shadowOpacity: 0.15, shadowRadius: 8, elevation: 2 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  error: { color: 'red', marginTop: 8, marginBottom: 8, textAlign: 'center', fontWeight: 'bold' },
  register: { color: '#FF6B6B', fontWeight: 'bold', fontSize: 15 },
});
