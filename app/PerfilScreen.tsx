import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function PerfilScreen({ navigation }) {
  const [userInfo, setUserInfo] = useState(null);
  const [mascotas, setMascotas] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({ nombre: '', apellido: '', telefono: '', direccion: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const token = await AsyncStorage.getItem('authToken');
      const user = await AsyncStorage.getItem('userInfo');
      if (!token || !user) {
        navigation.replace('Login');
        return;
      }
      const userObj = JSON.parse(user);
      // Usar cedula como identificador
      const cedula = userObj.cedula;
      setUserInfo(userObj);
      setForm({
        nombre: userObj.nombre ?? '',
        apellido: userObj.apellido ?? '',
        telefono: (userObj.telefono !== undefined && userObj.telefono !== null) ? String(userObj.telefono) : '',
        direccion: userObj.direccion ?? ''
      });
      // Obtener datos actualizados del propietario
      try {
        const res = await fetch(`https://api-express-mysql-taupe.vercel.app/api/propietarios/${cedula}`);
        const data = await res.json();
        if (data && (data.cedula || data.id)) {
          setUserInfo(data);
          setForm({
            nombre: data.nombre ?? '',
            apellido: data.apellido ?? '',
            telefono: (data.telefono !== undefined && data.telefono !== null) ? String(data.telefono) : '',
            direccion: data.direccion ?? ''
          });
        }
      } catch {}
      // Obtener mascotas del propietario por cedula usando endpoint correcto
      try {
        const res = await fetch(`https://api-express-mysql-taupe.vercel.app/api/v1/pacientes/owner/${cedula}`);
        const data = await res.json();
        console.log('Respuesta pacientes:', data);
        // Adaptar a la estructura real
        let mascotas = [];
        if (Array.isArray(data)) {
          mascotas = data;
        } else if (Array.isArray(data.pacientes)) {
          mascotas = data.pacientes;
        } else if (Array.isArray(data.data)) {
          mascotas = data.data;
        } else if (data.success && Array.isArray(data.result)) {
          mascotas = data.result;
        }
        setMascotas(mascotas);
      } catch (e) {
        console.log('Error obteniendo mascotas:', e);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const cedula = userInfo.cedula;
      const res = await fetch(`https://api-express-mysql-taupe.vercel.app/api/v1/propietarios/${cedula}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });
      if (res.ok) {
        // Actualizar localmente el userInfo
        setUserInfo(prev => ({ ...prev, ...form }));
        await AsyncStorage.setItem('userInfo', JSON.stringify({ ...userInfo, ...form }));
        Alert.alert('Éxito', 'Datos actualizados correctamente');
        setEditMode(false);
      } else {
        Alert.alert('Error', 'No se pudo actualizar');
      }
    } catch (e) {
      Alert.alert('Error', 'No se pudo actualizar');
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <View style={styles.bg}>
        <View style={styles.pawBg} pointerEvents="none">
          {[{top: 60, left: 30, rotate: '-15deg'}, {top: 180, right: 40, rotate: '10deg'}, {top: 320, left: 60, rotate: '8deg'}, {top: 420, right: 80, rotate: '-12deg'}, {top: 520, left: 120, rotate: '18deg'}].map((p, i) => (
            <View key={i} style={[styles.paw, { top: p.top, left: p.left, right: p.right, transform: [{ rotate: p.rotate }] }]} />
          ))}
        </View>
        <ActivityIndicator size="large" color="#9BCDB0" style={{zIndex: 1}} />
      </View>
    );
  }

  return (
    <View style={styles.bg}>
      {/* Fondo de huellitas */}
      <View style={styles.pawBg} pointerEvents="none">
        {[{top: 60, left: 30, rotate: '-15deg'}, {top: 180, right: 40, rotate: '10deg'}, {top: 320, left: 60, rotate: '8deg'}, {top: 420, right: 80, rotate: '-12deg'}, {top: 520, left: 120, rotate: '18deg'}].map((p, i) => (
          <View key={i} style={[styles.paw, { top: p.top, left: p.left, right: p.right, transform: [{ rotate: p.rotate }] }]} />
        ))}
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ alignItems: 'center', padding: 20 }}>
      {/* Avatar y nombre */}
      {/* Bajamos el header */}
      <View style={[styles.profileHeader, { marginTop: 40 }]}> 
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>
            {userInfo.nombre?.[0]?.toUpperCase() || ''}{userInfo.apellido?.[0]?.toUpperCase() || ''}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.profileName}>{userInfo.nombre} {userInfo.apellido}</Text>
          <Text style={styles.profileCedula}>Cédula: <Text style={{ color: '#4CAF50' }}>{userInfo.cedula}</Text></Text>
        </View>
        {/* Botón cerrar (opcional) */}
      </View>
      {/* Card de datos */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Datos del Propietario</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>NOMBRE</Text><Text style={styles.infoValue}>{userInfo.nombre}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>APELLIDO</Text><Text style={styles.infoValue}>{userInfo.apellido}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>TELÉFONO</Text><Text style={styles.infoValue}>{userInfo.telefono}</Text></View>
          <View style={styles.infoRow}><Text style={styles.infoLabel}>DIRECCIÓN</Text><Text style={styles.infoValue}>{userInfo.direccion}</Text></View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12 }}>
          <TouchableOpacity style={styles.editBtn} onPress={() => setEditMode(e => !e)}><Text style={styles.editBtnText}>{editMode ? 'Cancelar' : 'Editar'}</Text></TouchableOpacity>
        </View>
        {editMode && (
          <View style={{ marginTop: 10 }}>
            <TextInput style={styles.input} value={form.nombre} onChangeText={v => setForm(f => ({ ...f, nombre: v }))} placeholder="Nombre" />
            <TextInput style={styles.input} value={form.apellido} onChangeText={v => setForm(f => ({ ...f, apellido: v }))} placeholder="Apellido" />
            <TextInput style={styles.input} value={form.telefono} onChangeText={v => setForm(f => ({ ...f, telefono: v }))} placeholder="Teléfono" keyboardType="phone-pad" />
            <TextInput style={styles.input} value={form.direccion} onChangeText={v => setForm(f => ({ ...f, direccion: v }))} placeholder="Dirección" />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}><Text style={styles.saveBtnText}>{saving ? 'Guardando...' : 'Guardar'}</Text></TouchableOpacity>
          </View>
        )}
      </View>
      {/* Mascotas */}
      <View style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { color: '#4CAF50' }]}>Mascotas del Propietario</Text>
        {mascotas.length === 0 && <Text style={styles.value}>No tienes mascotas registradas.</Text>}
        {mascotas.map(m => (
          <View key={m.id_mascota} style={styles.petCard}>
            <View style={styles.petAvatar}><Text style={styles.petAvatarText}>{m.nombre?.[0]?.toUpperCase() || '?'}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.petName}>{m.nombre} <Text style={styles.petSpecie}>{m.especie}</Text> - <Text style={styles.petBreed}>{m.raza}</Text></Text>
              <View style={styles.petInfoRow}>
                <Text style={styles.petInfoBox}>Edad: <Text style={styles.petInfoVal}>{m.edad}</Text></Text>
                <Text style={styles.petInfoBox}>Peso: <Text style={styles.petInfoVal}>{m.peso}</Text></Text>
                <Text style={styles.petInfoBox}>Altura: <Text style={styles.petInfoVal}>{m.altura}</Text></Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  </View>
  );
}

const styles = StyleSheet.create({
    pawBg: { position: 'absolute', width: '100%', height: '100%', zIndex: 0 },
    paw: { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: '#C9A8D4', opacity: 0.18 },
  bg: { flex: 1, backgroundColor: '#FFF9E6' },
  profileHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, width: '100%' },
  avatarCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#B39DDB', alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 24 },
  profileName: { fontSize: 22, fontWeight: 'bold', color: '#FF6B6B' },
  profileCedula: { fontSize: 14, color: '#9BCDB0', fontWeight: 'bold' },
  sectionCard: { backgroundColor: '#fff', borderRadius: 18, padding: 18, marginVertical: 12, width: '100%', maxWidth: 420, shadowColor: '#C9A8D4', shadowOpacity: 0.12, shadowRadius: 8, elevation: 4 },
  sectionTitle: { fontWeight: 'bold', color: '#B39DDB', fontSize: 16, marginBottom: 10 },
  infoCard: { backgroundColor: '#F8F6FF', borderRadius: 12, padding: 14, marginBottom: 10, shadowColor: '#C9A8D4', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  infoLabel: { color: '#B39DDB', fontWeight: 'bold', fontSize: 13, width: 80 },
  infoValue: { color: '#222', fontWeight: 'bold', fontSize: 15 },
  deleteBtn: { borderWidth: 1, borderColor: '#FF6B6B', borderRadius: 16, paddingVertical: 8, paddingHorizontal: 18, backgroundColor: '#fff' },
  deleteBtnText: { color: '#FF6B6B', fontWeight: 'bold' },
  editBtn: { backgroundColor: '#9BCDB0', borderRadius: 16, paddingVertical: 8, paddingHorizontal: 18 },
  editBtnText: { color: '#fff', fontWeight: 'bold' },
  saveBtn: { backgroundColor: '#4CAF50', borderRadius: 16, paddingVertical: 8, paddingHorizontal: 18, alignSelf: 'flex-end', marginTop: 8 },
  saveBtnText: { color: '#fff', fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#9BCDB0', borderRadius: 8, padding: 8, backgroundColor: '#fff', fontSize: 16, marginBottom: 8 },
  petCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3EAFB', borderRadius: 12, padding: 12, marginVertical: 8, shadowColor: '#C9A8D4', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  petAvatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#FF6B6B', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  petAvatarText: { color: '#fff', fontWeight: 'bold', fontSize: 18 },
  petName: { fontWeight: 'bold', color: '#9C6BCB', fontSize: 16 },
  petSpecie: { color: '#9BCDB0', fontWeight: 'bold', fontSize: 13 },
  petBreed: { color: '#888', fontSize: 13 },
  petInfoRow: { flexDirection: 'row', marginTop: 4 },
  petInfoBox: { backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, marginRight: 8, fontSize: 13, color: '#888', fontWeight: 'bold' },
  petInfoVal: { color: '#4CAF50', fontWeight: 'bold' },
  value: { color: '#444', fontSize: 16 },
});
