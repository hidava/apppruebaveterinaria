import { createStackNavigator } from '@react-navigation/stack';
import React from 'react';




import CitasScreen from './CitasScreen';
import DashboardScreen from './DashboardScreen';
import EditarCitaScreen from './EditarCitaScreen';
import LoginScreen from './LoginScreen';
import NuevaCitaScreen from './NuevaCitaScreen';
import PerfilScreen from './PerfilScreen';
import RegisterScreen from './RegisterScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="Perfil" component={PerfilScreen} />
      <Stack.Screen name="Citas" component={CitasScreen} />
      <Stack.Screen name="NuevaCita" component={NuevaCitaScreen} />
      <Stack.Screen name="EditarCita" component={EditarCitaScreen} />
    </Stack.Navigator>
  );
}
