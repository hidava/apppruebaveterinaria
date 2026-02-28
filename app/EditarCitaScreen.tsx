import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function EditarCitaScreen({ navigation, route }) {
  const { cita, mascotas } = route.params;
  const [selectedMascota, setSelectedMascota] = useState(cita.id_mascota);
  const [fecha, setFecha] = useState(cita.fecha);
  const [hora, setHora] = useState(cita.hora);
  const [motivo, setMotivo] = useState(cita.motivo);
  const [saving, setSaving] = useState(false);

  const handleGuardar = async () => {
    if (!selectedMascota || !fecha || !hora || !motivo) {
      Alert.alert('Completa todos los campos');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`https://api-express-mysql-taupe.vercel.app/api/v1/citas/${cita.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id_mascota: selectedMascota,
          fecha,
          hora,
          motivo
        })
      });
      if (res.ok) {
        Alert.alert('Cita actualizada');
        navigation.goBack();
      } else {
        Alert.alert('Error al actualizar cita');
      }
    } catch {
      Alert.alert('Error al actualizar cita');
    }
    setSaving(false);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#FDF6F0' }} contentContainerStyle={{ alignItems: 'center', padding: 16 }}>
      <Text style={styles.title}>Editar Cita</Text>
      <Text style={styles.label}>Mascota</Text>
      <View style={styles.selectMascota}>
        {mascotas.map(m => (
          <TouchableOpacity key={m.id_mascota} style={[styles.mascotaBtn, selectedMascota === m.id_mascota && styles.mascotaBtnSelected]} onPress={() => setSelectedMascota(m.id_mascota)}>
            <Text style={[styles.mascotaBtnText, selectedMascota === m.id_mascota && styles.mascotaBtnTextSelected]}>{m.nombre}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.label}>Fecha (YYYY-MM-DD)</Text>
      <TextInput style={styles.input} value={fecha} onChangeText={setFecha} placeholder="Ej: 2026-05-01" />
      <Text style={styles.label}>Hora (HH:MM)</Text>
      <TextInput style={styles.input} value={hora} onChangeText={setHora} placeholder="Ej: 09:00" />
      <Text style={styles.label}>Motivo</Text>
      <TextInput style={styles.input} value={motivo} onChangeText={setMotivo} placeholder="Motivo de la cita" />
      <TouchableOpacity style={styles.guardarBtn} onPress={handleGuardar} disabled={saving}>
        <Text style={styles.guardarBtnText}>{saving ? 'Guardando...' : 'Guardar Cambios'}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.cancelarBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.cancelarBtnText}>Cancelar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: 'bold', color: '#FF7B8A', marginTop: 20, marginBottom: 8 },
  label: { fontWeight: 'bold', color: '#8BC49B', marginTop: 16, alignSelf: 'flex-start' },
  selectMascota: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8 },
  mascotaBtn: { backgroundColor: '#F3E6F9', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8, margin: 4 },
  mascotaBtnSelected: { backgroundColor: '#8BC49B' },
  mascotaBtnText: { color: '#8BC49B', fontWeight: 'bold' },
  mascotaBtnTextSelected: { color: 'white' },
  input: { backgroundColor: 'white', borderRadius: 8, padding: 10, marginTop: 8, width: '100%', maxWidth: 400, borderWidth: 1, borderColor: '#E0E0E0' },
  guardarBtn: { backgroundColor: '#8BC49B', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10, marginTop: 24 },
  guardarBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  cancelarBtn: { backgroundColor: '#B36DD2', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10, marginTop: 12 },
  cancelarBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});
