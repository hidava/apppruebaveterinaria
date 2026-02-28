
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

// Utilidad para formatear fecha a YYYY-MM-DD
function formatDate(date) {
  return date.toISOString().split('T')[0];
}

// Horas permitidas (como en el frontend web)
const HORAS = [
  '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00',
  '15:00', '16:00', '17:00',
  '18:00',
];

import AsyncStorage from '@react-native-async-storage/async-storage';

export default function NuevaCitaScreen({ navigation, route }) {
  const { mascotas } = route.params;
  const [step, setStep] = useState(1);
  const [selectedMascota, setSelectedMascota] = useState(mascotas[0]?.id_mascota || '');
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [motivo, setMotivo] = useState('');
  const [saving, setSaving] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [date, setDate] = useState(new Date());
  const [horasDisponibles, setHorasDisponibles] = useState(HORAS);
  const [loadingHoras, setLoadingHoras] = useState(false);
  const [citasDia, setCitasDia] = useState([]);
  const [citasMascota, setCitasMascota] = useState([]);
  const [userCedula, setUserCedula] = useState('');

  // Obtener la cédula del usuario logueado
  useEffect(() => {
    AsyncStorage.getItem('userInfo').then(user => {
      if (user) {
        try {
          const userObj = JSON.parse(user);
          setUserCedula(userObj.cedula || '');
        } catch {}
      }
    });
  }, []);

  // Paso 1: Selección de mascota
  // Paso 2: Selección de fecha
  // Paso 3: Selección de hora
  // Paso 4: Motivo
  // Paso 5: Resumen y confirmación

  // Cargar horas disponibles y citas del día al seleccionar fecha
  useEffect(() => {
    if (step === 3 && fecha) {
      setLoadingHoras(true);
      fetch(`https://api-express-mysql-taupe.vercel.app/api/v1/citas/fecha/${fecha}`)
        .then(res => res.json())
        .then(data => {
          const citas = Array.isArray(data.data) ? data.data : [];
          setCitasDia(citas);
          if (citas.length >= 12) {
            setHorasDisponibles([]);
          } else {
            const horasOcupadas = citas.map(c => {
              const h = c.hora_cita || c.hora;
              return h ? h.slice(0,5) : null;
            }).filter(Boolean);
            const disponibles = HORAS.filter(h => !horasOcupadas.includes(h));
            setHorasDisponibles(disponibles);
          }
        })
        .catch(() => {
          setHorasDisponibles([]); // Si hay error, no mostrar ninguna hora
        })
        .finally(() => setLoadingHoras(false));
    }
  }, [step, fecha]);

  // Cargar citas de la mascota para evitar duplicados
  useEffect(() => {
    if (selectedMascota && fecha) {
      fetch(`https://api-express-mysql-taupe.vercel.app/api/v1/citas/mascota/${selectedMascota}`)
        .then(res => res.json())
        .then(data => setCitasMascota(Array.isArray(data.data) ? data.data : []))
        .catch(() => setCitasMascota([]));
    }
  }, [selectedMascota, fecha]);

  // Validaciones por paso
  const validarPaso = () => {
    if (step === 1 && !selectedMascota) {
      Alert.alert('Selecciona una mascota');
      return false;
    }
    if (step === 2 && !fecha) {
      Alert.alert('Selecciona una fecha');
      return false;
    }
    if (step === 3 && !hora) {
      Alert.alert('Selecciona una hora');
      return false;
    }
    if (step === 4 && !motivo.trim()) {
      Alert.alert('Escribe el motivo de la cita');
      return false;
    }
    return true;
  };

  // Validaciones de negocio antes de guardar
  const validarNegocio = () => {
    // No más de 12 citas ese día (según backend)
    if (citasDia.length >= 12) {
      Alert.alert('No hay cupos disponibles para ese día');
      return false;
    }
    // No duplicar cita mascota/fecha/hora
    if (citasMascota.some(c => c.fecha === fecha && c.hora === hora)) {
      Alert.alert('Ya existe una cita para esa mascota en ese horario');
      return false;
    }
    // No permitir horas pasadas si la fecha es hoy
    const hoy = formatDate(new Date());
    if (fecha === hoy) {
      const ahora = new Date();
      const [h, m] = hora.split(':');
      const horaCita = new Date();
      horaCita.setHours(Number(h), Number(m), 0, 0);
      if (horaCita <= ahora) {
        Alert.alert('No puedes agendar en una hora pasada');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validarPaso()) return;
    if (step === 3 && !validarNegocio()) return;
    setStep(step + 1);
  };

  const handlePrev = () => setStep(step - 1);

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
      setFecha(formatDate(selectedDate));
      setHora(''); // Reset hora al cambiar fecha
    }
  };

  const handleGuardar = async () => {
    if (!validarPaso() || !validarNegocio()) return;
    setSaving(true);
    try {
      const res = await fetch('https://api-express-mysql-taupe.vercel.app/api/v1/citas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          propietarios_cedula: userCedula,
          pacientes_id_mascota: selectedMascota,
          fecha_cita: fecha,
          hora_cita: hora,
          descripcion: motivo
        })
      });
      let errorMsg = '';
      if (!res.ok) {
        try {
          const data = await res.json();
          errorMsg = data.message || JSON.stringify(data);
        } catch (e) {
          errorMsg = 'Error desconocido';
        }
        Alert.alert('Error al crear cita', errorMsg);
      } else {
        Alert.alert('Cita creada');
        navigation.goBack();
      }
    } catch (err) {
      Alert.alert('Error al crear cita', err?.message || String(err));
    }
    setSaving(false);
  };

  // Renderizado por paso
  return (
    <View style={styles.bg}>
      {/* Fondo de huellitas */}
      <View style={styles.pawBg} pointerEvents="none">
        {[{top: 60, left: 30, rotate: '-15deg'}, {top: 180, right: 40, rotate: '10deg'}, {top: 320, left: 60, rotate: '8deg'}, {top: 420, right: 80, rotate: '-12deg'}, {top: 520, left: 120, rotate: '18deg'}].map((p, i) => (
          <View key={i} style={[styles.paw, { top: p.top, left: p.left, right: p.right, transform: [{ rotate: p.rotate }] }]} />
        ))}
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ alignItems: 'center', padding: 16 }}>
        <Text style={styles.title}>Nueva Cita</Text>
        {step === 1 && (
        <>
          <Text style={styles.labelMorado}>Selecciona una mascota</Text>
          <View style={styles.selectMascota}>
            {mascotas.map(m => (
              <TouchableOpacity key={m.id_mascota} style={[styles.mascotaBtn, selectedMascota === m.id_mascota && styles.mascotaBtnSelected]} onPress={() => setSelectedMascota(m.id_mascota)}>
                <Text style={[styles.mascotaBtnText, selectedMascota === m.id_mascota && styles.mascotaBtnTextSelected]}>{m.nombre}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
      {step === 2 && (
        <>
          <Text style={styles.label}>Selecciona una fecha</Text>
          <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
            <Text>{fecha ? fecha : 'Toca para elegir fecha'}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              minimumDate={new Date()}
              onChange={handleDateChange}
            />
          )}
        </>
      )}
      {step === 3 && (
        <>
          <Text style={styles.label}>Selecciona una hora</Text>
          {loadingHoras ? <ActivityIndicator color="#8BC49B" /> : (
            <View style={styles.selectMascota}>
              {horasDisponibles.length === 0 && <Text>No hay horarios disponibles</Text>}
              {horasDisponibles.map(h => (
                <TouchableOpacity key={h} style={[styles.mascotaBtn, hora === h && styles.mascotaBtnSelected]} onPress={() => setHora(h)}>
                  <Text style={[styles.mascotaBtnText, hora === h && styles.mascotaBtnTextSelected]}>{h}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </>
      )}
      {step === 4 && (
        <>
          <Text style={styles.label}>Motivo de la cita</Text>
          <TextInput style={styles.input} value={motivo} onChangeText={setMotivo} placeholder="Motivo de la cita" multiline />
        </>
      )}
      {step === 5 && (
        <>
          <Text style={styles.label}>Resumen</Text>
          <View style={styles.resumenCard}>
            <Text style={styles.resumenLabel}>Mascota:</Text>
            <Text style={styles.resumenValue}>{mascotas.find(m => m.id_mascota === selectedMascota)?.nombre}</Text>
            <Text style={styles.resumenLabel}>Fecha:</Text>
            <Text style={styles.resumenValue}>{fecha}</Text>
            <Text style={styles.resumenLabel}>Hora:</Text>
            <Text style={styles.resumenValue}>{hora}</Text>
            <Text style={styles.resumenLabel}>Motivo:</Text>
            <Text style={styles.resumenValue}>{motivo}</Text>
          </View>
        </>
      )}
        <View style={{ flexDirection: 'row', marginTop: 24 }}>
        {step > 1 && (
          <TouchableOpacity style={styles.cancelarBtn} onPress={handlePrev}>
            <Text style={styles.cancelarBtnText}>Atrás</Text>
          </TouchableOpacity>
        )}
        {step < 5 && (
          <TouchableOpacity style={styles.guardarBtn} onPress={handleNext}>
            <Text style={styles.guardarBtnText}>Siguiente</Text>
          </TouchableOpacity>
        )}
        {step === 5 && (
          <TouchableOpacity style={styles.guardarBtn} onPress={handleGuardar} disabled={saving}>
            <Text style={styles.guardarBtnText}>{saving ? 'Guardando...' : 'Confirmar Cita'}</Text>
          </TouchableOpacity>
        )}
      </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
    bg: { flex: 1, backgroundColor: '#FFF9E6' },
    pawBg: { position: 'absolute', width: '100%', height: '100%', zIndex: 0 },
    paw: { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: '#C9A8D4', opacity: 0.18 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#FF7B8A', marginTop: 48, marginBottom: 8 },
  label: { fontWeight: 'bold', color: '#8BC49B', marginTop: 16, alignSelf: 'flex-start' },
  selectMascota: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 8 },
  mascotaBtn: { backgroundColor: '#F3E6F9', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8, margin: 4 },
  mascotaBtnSelected: { backgroundColor: '#B36DD2' },
  mascotaBtnText: { color: '#8BC49B', fontWeight: 'bold' },
  mascotaBtnTextSelected: { color: '#222' },
  labelMorado: { fontWeight: 'bold', color: '#B36DD2', marginTop: 16, alignSelf: 'flex-start' },
  input: { backgroundColor: 'white', borderRadius: 8, padding: 10, marginTop: 8, width: '100%', maxWidth: 400, borderWidth: 1, borderColor: '#E0E0E0' },
  guardarBtn: { backgroundColor: '#8BC49B', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10, marginLeft: 8 },
  guardarBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  cancelarBtn: { backgroundColor: '#B36DD2', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 10, marginRight: 8 },
  cancelarBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  resumenCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginTop: 12, width: '100%', maxWidth: 400, elevation: 2 },
  resumenLabel: { color: '#8BC49B', fontWeight: 'bold', marginTop: 8 },
  resumenValue: { color: '#333', marginBottom: 4 },
});
