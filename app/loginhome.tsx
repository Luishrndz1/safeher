import * as Location from 'expo-location';

import React, { useState } from 'react';
import {
    Alert,
    Image,
    ScrollView,
    Share,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
 
// ========== PALETA DE COLORES ==========
const colors = {
  moradoOscuro: '#4A1D3F',
  morado: '#8A4F7A',
  moradoClaro: '#B47BA4',
  lila: '#D4A5C4',
  rosa: '#F7C5D1',
  rosaClaro: '#FFE0EB',
  blanco: '#FFFFFF',
  gris: '#666666',
  grisClaro: '#F5F5F5',
  error: '#ff4444',
  exito: '#00C851',
};
 
// ========== TIPS DE SEGURIDAD ==========
const tipsSeguridad = [
  '• No compartas tu ubicación en redes sociales.',
  '• Mantén tu teléfono siempre cargado.',
  '• Comparte tu ruta con familiares o amigos de confianza.',
  '• Si te sientes en peligro, llama al 911 inmediatamente.',
  '• Usa el botón de emergencia para activar el seguimiento en tiempo real.',
];
 
// ========== NOTAS MOTIVACIONALES ==========
const notasMotivacionales = [
  '🌸 Tú eres fuerte, valiosa y capaz.',
  '💪 No estás sola, siempre hay alguien dispuesto a ayudarte.',
  '✨ Cada paso que das es un paso hacia tu bienestar.',
  '🌟 Confía en tu intuición, ella te guiará.',
  '💖 Mereces sentirte segura y en paz.',
];
 
// ========== PROPS ==========
import { router } from "expo-router";
export default function LoginHome({ onEmergencyPress }: LoginHomeProps) {
  const [motivacionIndex, setMotivacionIndex] = useState(0);
 
  // Obtener ubicación actual para compartir (se obtiene solo cuando se necesita)
  const obtenerUbicacion = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso denegado', 'No se puede acceder a la ubicación.');
        return null;
      }
      const loc = await Location.getCurrentPositionAsync({});
      return loc.coords;
    } catch (error) {
      Alert.alert('Error', 'No se pudo obtener la ubicación.');
      return null;
    }
  };
 
  // ========== COMPARTIR UBICACIÓN ==========
  // Esta función está conectada a la lógica de index.tsx (puedes modificarla según necesites)
  const compartirUbicacion = async () => {
    const coords = await obtenerUbicacion();
    if (!coords) return;
 
    const { latitude, longitude } = coords;
    const mapLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
    const mensaje = `📍 Mi ubicación actual es: ${mapLink}`;
 
    try {
      await Share.share({
        message: mensaje,
        title: 'Compartir ubicación',
      });
    } catch (error) {
      Alert.alert('Error', 'No se pudo compartir la ubicación.');
    }
  };
 
  // ========== REPORTE DE ACOSO ==========
  const reportarAcoso = () => {
    // Aquí puedes implementar la navegación a un formulario o acción
    Alert.alert('Reporte de acoso', 'Función en desarrollo. Pronto podrás reportar incidentes.');
  };
 
  // ========== TIENDA ==========
  const irTienda = () => {
    Alert.alert('Tienda de seguridad femenil', 'Aquí podrás encontrar productos de seguridad.');
  };
 
  // Cambiar nota motivacional
  const cambiarNota = () => {
    setMotivacionIndex((prev) => (prev + 1) % notasMotivacionales.length);
  };
 
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* ========== HEADER ========== */}
      <View style={styles.header}>
        {/* Asegúrate de que la ruta del logo sea correcta: assets/images/SafeHER.png */}
        <Image source={require('../assets/images/SafeHER.jpeg')} style={styles.logo} />
        <Text style={styles.titulo}>SafeHer</Text>
      </View>
 
      {/* ========== CUADRÍCULA DE ACCIONES ========== */}
      <View style={styles.grid}>
        {/* Tienda */}
        <TouchableOpacity style={styles.card} onPress={irTienda}>
          <Text style={styles.cardEmoji}>🛍️</Text>
          <Text style={styles.cardTitle}>Tienda de seguridad femenil</Text>
        </TouchableOpacity>
 
        {/* Botón de emergencia */}
        <TouchableOpacity style={[styles.card, styles.cardEmergencia]} onPress={onEmergencyPress}>
          <Text style={styles.cardEmoji}>🚨</Text>
          <Text style={styles.cardTitle}>EMERGENCIA</Text>
        </TouchableOpacity>
 
        {/* Compartir ubicación */}
        <TouchableOpacity style={styles.card} onPress={compartirUbicacion}>
          <Text style={styles.cardEmoji}>📍</Text>
          <Text style={styles.cardTitle}>Compartir ubicación</Text>
        </TouchableOpacity>
 
        {/* Reporte de acoso */}
        <TouchableOpacity style={styles.card} onPress={reportarAcoso}>
          <Text style={styles.cardEmoji}>📢</Text>
          <Text style={styles.cardTitle}>Reporte de acoso</Text>
        </TouchableOpacity>
      </View>
 
      {/* ========== TIPS DE SEGURIDAD ========== */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tips de seguridad</Text>
        <View style={styles.cardTips}>
          {tipsSeguridad.map((tip, index) => (
            <Text key={index} style={styles.tipTexto}>
              {tip}
            </Text>
          ))}
        </View>
      </View>
 
      {/* ========== NOTAS MOTIVACIONALES ========== */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Nota motivacional</Text>
        <TouchableOpacity style={styles.cardNota} onPress={cambiarNota}>
          <Text style={styles.notaTexto}>{notasMotivacionales[motivacionIndex]}</Text>
          <Text style={styles.notaPie}>Toca para otra nota ✨</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
 
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.rosa,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 10,
  },
  logo: {
    width: 50,
    height: 50,
    marginRight: 10,
    resizeMode: 'contain',
  },
  titulo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.moradoOscuro,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  card: {
    width: '48%', // Aproximadamente mitad del ancho con espacio
    backgroundColor: colors.moradoClaro,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardEmergencia: {
    backgroundColor: colors.error, // Rojo para destacar
  },
  cardEmoji: {
    fontSize: 40,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.blanco,
    textAlign: 'center',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.moradoOscuro,
    marginBottom: 12,
  },
  cardTips: {
    backgroundColor: colors.moradoClaro,
    borderRadius: 15,
    padding: 18,
  },
  tipTexto: {
    fontSize: 16,
    color: colors.blanco,
    marginBottom: 8,
    lineHeight: 22,
  },
  cardNota: {
    backgroundColor: colors.moradoClaro,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
  },
  notaTexto: {
    fontSize: 18,
    color: colors.blanco,
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 10,
  },
  notaPie: {
    fontSize: 14,
    color: colors.rosaClaro,
    marginTop: 5,
  },
});