import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CitasScreen({ navigation }) {
  const [citas, setCitas] = useState([]);
  const [mascotas, setMascotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const user = await AsyncStorage.getItem('userInfo');
      if (!user) {
        navigation.replace('Login');
        return;
      }
      const userObj = JSON.parse(user);
      setUserInfo(userObj);
      // Obtener mascotas del usuario
      try {
        const resMascotas = await fetch(`https://api-express-mysql-taupe.vercel.app/api/v1/pacientes/owner/${userObj.cedula}`);
        const dataMascotas = await resMascotas.json();
        setMascotas(Array.isArray(dataMascotas.data) ? dataMascotas.data : []);
      } catch {}
      // Obtener citas del usuario (forzar recarga siempre que se navegue a la pantalla)
      try {
        const resCitas = await fetch(`https://api-express-mysql-taupe.vercel.app/api/v1/citas/propietario/${userObj.cedula}`);
        const dataCitas = await resCitas.json();
        setCitas(Array.isArray(dataCitas.data) ? dataCitas.data : []);
      } catch {}
      setLoading(false);
    };
    const unsubscribe = navigation.addListener('focus', fetchData);
    return unsubscribe;
  }, [navigation]);

  const handleEliminar = async (id) => {
    try {
      const res = await fetch(`https://api-express-mysql-taupe.vercel.app/api/v1/citas/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setCitas(citas.filter(c => c.id !== id));
        Alert.alert('Eliminada', 'La cita fue eliminada');
      } else {
        Alert.alert('Error', 'No se pudo eliminar');
      }
    } catch {
      Alert.alert('Error', 'No se pudo eliminar');
    }
  };

  if (loading) {
    return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" color="#9BCDB0" /></View>;
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#FDF6F0' }} contentContainerStyle={{ alignItems: 'center', padding: 16 }}>
      <Text style={styles.title}>Gestión de Citas</Text>
      <TouchableOpacity style={styles.nuevaCitaBtn} onPress={() => navigation.navigate('NuevaCita', { mascotas })}>
        <Text style={styles.nuevaCitaBtnText}>+ Nueva Cita</Text>
      </TouchableOpacity>
      <Text style={styles.sectionTitle}>Citas Registradas</Text>
      {citas.length === 0 && <Text style={styles.value}>No tienes citas registradas.</Text>}
      {citas.map(cita => (
        <View key={cita.id_cita || cita.id} style={styles.cardCita}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={styles.iconoCalendario}><Text style={{ fontSize: 22 }}>📅</Text></View>
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.labelMascota}>MASCOTA</Text>
              <Text style={styles.nombreMascota}>{cita.mascota_nombre || cita.paciente_nombre}</Text>
              <Text style={styles.labelPropietario}>PROPIETARIO</Text>
              <Text style={styles.nombrePropietario}>{userInfo.nombre} {userInfo.apellido}</Text>
              <Text style={styles.labelFecha}>FECHA / HORA</Text>
              <Text style={styles.fechaHora}>{(cita.fecha || cita.fecha_cita)} · {(cita.hora || cita.hora_cita)}</Text>
              <Text style={styles.labelMotivo}>Motivo:</Text>
              <Text style={styles.motivo}>{cita.motivo || cita.descripcion}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', justifyContent: 'space-between', height: 80 }}>
              <View style={styles.estadoPendiente}><Text style={styles.estadoPendienteText}>{cita.estado || 'PENDIENTE'}</Text></View>
            </View>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: 'bold', color: '#FF7B8A', marginTop: 60, marginBottom: 8 },
  nuevaCitaBtn: { backgroundColor: '#8BC49B', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10, marginBottom: 16 },
  nuevaCitaBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#B36DD2', marginBottom: 8, alignSelf: 'flex-start' },
  cardCita: { backgroundColor: 'white', borderRadius: 16, padding: 16, marginVertical: 8, width: '100%', maxWidth: 400, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, elevation: 2, borderLeftWidth: 4, borderLeftColor: '#FF7B8A' },
  iconoCalendario: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#F3E6F9', alignItems: 'center', justifyContent: 'center' },
  labelMascota: { color: '#8BC49B', fontWeight: 'bold', fontSize: 12, marginTop: 4 },
  nombreMascota: { fontWeight: 'bold', fontSize: 18, color: '#222' },
  labelPropietario: { color: '#8BC49B', fontWeight: 'bold', fontSize: 12, marginTop: 8 },
  nombrePropietario: { fontWeight: 'bold', fontSize: 16, color: '#222' },
  labelFecha: { color: '#8BC49B', fontWeight: 'bold', fontSize: 12, marginTop: 8 },
  fechaHora: { fontWeight: 'bold', fontSize: 16, color: '#4CAF50' },
  labelMotivo: { color: '#222', fontWeight: 'bold', fontSize: 13, marginTop: 8 },
  motivo: { color: '#222', fontSize: 14 },
  estadoPendiente: { backgroundColor: '#FFF6C2', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 4 },
  estadoPendienteText: { color: '#E6B800', fontWeight: 'bold' },
  editarBtn: { backgroundColor: '#8BC49B', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 6, marginTop: 8 },
  editarBtnText: { color: 'white', fontWeight: 'bold' },
  eliminarBtn: { backgroundColor: '#FF7B8A', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 6, marginTop: 8 },
  eliminarBtnText: { color: 'white', fontWeight: 'bold' },
  value: { color: '#888', fontSize: 15, marginTop: 10 },
});
