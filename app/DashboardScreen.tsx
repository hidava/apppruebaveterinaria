
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function DashboardScreen({ navigation }) {
  const [userInfo, setUserInfo] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const token = await AsyncStorage.getItem('authToken');
      const user = await AsyncStorage.getItem('userInfo');
      if (!token) {
        navigation.replace('Login');
      } else if (user) {
        setUserInfo(JSON.parse(user));
      }
    };
    loadUser();
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('userInfo');
    navigation.replace('Login');
  };

  if (!userInfo) {
    return (
      <View style={styles.bg}><Text style={styles.loading}>Cargando usuario...</Text></View>
    );
  }

  return (
    <View style={styles.bg}>
      {/* Fondo decorativo de huellitas igual que login */}
      <View style={styles.pawBg} pointerEvents="none">
        {[...Array(18)].map((_, i) => (
          <View key={i} style={[styles.paw, {
            top: Math.random() * 700,
            left: Math.random() * 350,
            opacity: 0.12 + Math.random() * 0.08
          }]} />
        ))}
      </View>
      {/* Barra superior morada */}
      <View style={styles.topPurpleBar}>
        <Text style={styles.topBarText}>Veterinaria Patitas Felices</Text>
      </View>
      {/* Card principal */}
      <View style={styles.mainCard}>
        {/* Imagen del perro eliminada temporalmente para evitar errores de render */}
        {/* Bienvenida */}
        <View style={styles.welcomeBox}>
          <Text style={styles.welcomeTitle}>BIENVENIDO/A:</Text>
          <Text style={styles.welcomeName}>{userInfo.nombre} {userInfo.apellido}</Text>
          <Text style={styles.welcomeCedula}>Cédula: {userInfo.cedula}</Text>
        </View>
        {/* Marca y dashboard */}
        <View style={styles.brandRow}>
          <Text style={styles.brand}><Text style={styles.plus}>+</Text> Patitas Felices</Text>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Cerrar Sesión</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>Dashboard de Administración</Text>
      </View>
      {/* Cards */}
      <View style={styles.cardsRow}>
        <DashboardCard
          title="Mi Perfil"
          icon={null}
          color="#C9A8D4"
          iconComponent={<View style={styles.cardIconCircle}><View style={styles.profileIconBar} /><View style={styles.profileIconHead} /></View>}
          onPress={() => navigation.navigate('Perfil')}
        />
        <DashboardCard
          title="Citas"
          icon={null}
          color="#9BCDB0"
          iconComponent={<View style={styles.cardIconCircle}><View style={styles.calendarIconBody}><View style={styles.calendarIconLine} /><View style={styles.calendarIconLine} /><View style={styles.calendarIconLine} /></View><View style={styles.calendarIconTop} /></View>}
          onPress={() => navigation.navigate('Citas')}
        />
      </View>
    </View>
  );
}

function DashboardCard({ title, icon, color, iconComponent, onPress }) {
  return (
    <TouchableOpacity style={[styles.card, { backgroundColor: '#fff', borderColor: color }]} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.cardIconWrapper}>
        {iconComponent}
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <View style={styles.verBtn}><Text style={styles.verBtnText}>VER →</Text></View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#FFF9E6' },
  pawBg: { position: 'absolute', width: '100%', height: '100%', zIndex: 0 },
  paw: { position: 'absolute', width: 60, height: 60, borderRadius: 30, backgroundColor: '#C9A8D4' },
  pawBg1: { position: 'absolute', top: 0, left: 0, width: '100%', height: 220, opacity: 0.18, zIndex: 0 },
  pawBg2: { position: 'absolute', bottom: 0, right: 0, width: '100%', height: 180, opacity: 0.13, zIndex: 0 },
  loading: { fontSize: 18, color: '#888', marginTop: 40 },
  topPurpleBar: { width: '100%', backgroundColor: '#B39DDB', paddingVertical: 12, alignItems: 'flex-start', paddingLeft: 18, marginBottom: 10, marginTop: 40 },
  topBarText: { color: '#fff', fontWeight: 'bold', fontSize: 20, letterSpacing: 0.5 },
  mainCard: { backgroundColor: '#fff', borderRadius: 24, padding: 18, width: '94%', maxWidth: 500, alignItems: 'center', shadowColor: '#C9A8D4', shadowOpacity: 0.15, shadowRadius: 16, elevation: 8, marginTop: 10 },
  dogContainer: { alignItems: 'center', marginTop: -32, marginBottom: 8 },
  dogEmoji: { fontSize: 54, marginBottom: -10 },
  welcomeBox: { backgroundColor: '#fff', borderRadius: 12, padding: 16, alignItems: 'flex-start', borderWidth: 1, borderColor: '#C9A8D4', minWidth: 180, marginTop: 8, alignSelf: 'center', width: '90%', marginBottom: 8 },
  welcomeTitle: { color: '#9C6BCB', fontWeight: 'bold', fontSize: 13, marginBottom: 2 },
  welcomeName: { color: '#9C6BCB', fontWeight: 'bold', fontSize: 18 },
  welcomeCedula: { color: '#888', fontSize: 13 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginTop: 8 },
  brand: { fontSize: 26, fontWeight: 'bold', color: '#FF6B6B', textAlign: 'center' },
  plus: { color: '#FF6B6B', fontWeight: 'bold', fontSize: 30 },
  subtitle: { fontSize: 15, color: '#9BCDB0', textAlign: 'center', fontWeight: '500' },
  logoutBtn: { backgroundColor: '#9BCDB0', borderRadius: 20, paddingVertical: 10, paddingHorizontal: 18, alignSelf: 'flex-end', shadowColor: '#9BCDB0', shadowOpacity: 0.15, shadowRadius: 8, elevation: 2 },
  logoutText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  cardsRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 40, width: '100%' },
  card: { flex: 1, marginHorizontal: 16, alignItems: 'center', borderRadius: 24, borderWidth: 2, paddingVertical: 28, paddingHorizontal: 12, maxWidth: 180, minWidth: 140, backgroundColor: '#fff', shadowColor: '#C9A8D4', shadowOpacity: 0.10, shadowRadius: 8, elevation: 4 },
  cardIconWrapper: { marginBottom: 12, alignItems: 'center', justifyContent: 'center' },
  cardIconCircle: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#F3EAFB', alignItems: 'center', justifyContent: 'center', marginBottom: 0, position: 'relative' },
  // Icono perfil (barras y cabeza)
  profileIconBar: { width: 22, height: 10, backgroundColor: '#C9A8D4', borderRadius: 6, position: 'absolute', bottom: 6, left: 13 },
  profileIconHead: { width: 16, height: 16, backgroundColor: '#C9A8D4', borderRadius: 8, position: 'absolute', top: 6, left: 16 },
  // Icono calendario
  calendarIconBody: { width: 28, height: 22, backgroundColor: '#9BCDB0', borderRadius: 6, marginTop: 10, alignItems: 'center', justifyContent: 'space-between', padding: 2 },
  calendarIconTop: { width: 28, height: 6, backgroundColor: '#7bbd97', borderTopLeftRadius: 6, borderTopRightRadius: 6, position: 'absolute', top: 4, left: 10 },
  calendarIconLine: { width: 20, height: 2, backgroundColor: '#fff', borderRadius: 1, marginVertical: 1 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#444', marginBottom: 8, textAlign: 'center' },
  verBtn: { backgroundColor: '#fff', borderRadius: 20, paddingVertical: 4, paddingHorizontal: 16, borderWidth: 1, borderColor: '#C9A8D4', marginTop: 8 },
  verBtnText: { color: '#9BCDB0', fontWeight: 'bold', fontSize: 14 },
});
