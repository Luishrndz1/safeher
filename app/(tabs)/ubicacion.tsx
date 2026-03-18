import * as Location from 'expo-location';
import { LocationObjectCoords } from 'expo-location';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import MapView, { Marker, Polygon, Polyline } from 'react-native-maps';
 
// Pantalla de inicio después del login (ahora es la primera vista)
import LoginHome from '../loginhome'; // Ajusta la ruta si es necesario 👈
 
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
 
// ========== CONSTANTES Y ZONAS DE RIESGO ==========
const EMERGENCY_DURATION = 30 * 60 * 1000;
 
const zonasRiesgo = [
  {
    id: 1,
    name: 'Los Reyes (Municipio de La Paz)',
    description: 'Zona cercana a la cabecera municipal',
    coordinates: [
      { latitude: 19.365, longitude: -98.982 },
      { latitude: 19.365, longitude: -98.972 },
      { latitude: 19.355, longitude: -98.972 },
      { latitude: 19.355, longitude: -98.982 },
    ],
    fillColor: 'rgba(255, 0, 0, 0.3)',
    strokeColor: '#FF0000',
  },
  {
    id: 2,
    name: 'Chimalhuacán',
    description: 'Zona centro del municipio',
    coordinates: [
      { latitude: 19.423, longitude: -98.945 },
      { latitude: 19.423, longitude: -98.935 },
      { latitude: 19.413, longitude: -98.935 },
      { latitude: 19.413, longitude: -98.945 },
    ],
    fillColor: 'rgba(255, 165, 0, 0.3)',
    strokeColor: '#FFA500',
  },
];
 
function puntoEnPoligono(
  punto: { latitude: number; longitude: number },
  poligono: { latitude: number; longitude: number }[]
): boolean {
  let dentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const xi = poligono[i].longitude,
      yi = poligono[i].latitude;
    const xj = poligono[j].longitude,
      yj = poligono[j].latitude;
 
    const intersect =
      yi > punto.latitude !== yj > punto.latitude &&
      punto.longitude < ((xj - xi) * (punto.latitude - yi)) / (yj - yi) + xi;
    if (intersect) dentro = !dentro;
  }
  return dentro;
}
 
// ========== PANTALLA DE EMERGENCIA (sin cambios) ==========
interface EmergencyScreenProps {
  onExit: () => void;
}
 
function EmergencyScreen({ onExit }: EmergencyScreenProps) {
  const [estado, setEstado] = useState<'obteniendo' | 'activo' | 'compartido' | 'error'>('obteniendo');
  const [ubicacionActual, setUbicacionActual] = useState<LocationObjectCoords | null>(null);
  const [rutaCoordenadas, setRutaCoordenadas] = useState<LocationObjectCoords[]>([]);
  const [tiempoRestante, setTiempoRestante] = useState<number>(EMERGENCY_DURATION);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [enZonaRiesgo, setEnZonaRiesgo] = useState<boolean>(false);
  const [zonasCruzadas, setZonasCruzadas] = useState<Set<number>>(new Set());
 
  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const mapRef = useRef<MapView | null>(null);
 
  const iniciarSeguimiento = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('Permiso de ubicación denegado');
        setEstado('error');
        return;
      }
 
      const locInicial = await Location.getCurrentPositionAsync({});
      setUbicacionActual(locInicial.coords);
      setRutaCoordenadas([locInicial.coords]);
 
      const sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 3000,
          distanceInterval: 5,
        },
        (nuevaUbicacion) => {
          const coords = nuevaUbicacion.coords;
          setUbicacionActual(coords);
          setRutaCoordenadas((prev) => [...prev, coords]);
 
          const zonasActuales = zonasRiesgo.filter((zona) =>
            puntoEnPoligono(coords, zona.coordinates)
          );
 
          setEnZonaRiesgo(zonasActuales.length > 0);
 
          zonasActuales.forEach((zona) => {
            if (!zonasCruzadas.has(zona.id)) {
              setZonasCruzadas((prev) => new Set(prev).add(zona.id));
              Alert.alert(
                `⚠️ Entraste a ${zona.name}`,
                zona.description || 'Ten cuidado, estás en una zona de riesgo.'
              );
            }
          });
        }
      );
      subscriptionRef.current = sub;
      setEstado('activo');
    } catch (error: any) {
      setErrorMsg('Error al obtener ubicación: ' + error.message);
      setEstado('error');
    }
  };
 
  const detenerEmergencia = () => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    onExit();
  };
 
  const compartirUbicacion = async () => {
    if (!ubicacionActual) return;
 
    const { latitude, longitude } = ubicacionActual;
    const mapLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
    const mensaje = `🚨 ¡NECESITO AYUDA! Mi ubicación actual (en tiempo real) es: ${mapLink}`;
 
    try {
      await Share.share({
        message: mensaje,
        title: 'Alerta de Emergencia - Ubicación en Vivo',
      });
      setEstado('compartido');
    } catch (error) {
      Alert.alert('Error', 'No se pudo compartir la ubicación.');
    }
  };
 
  useEffect(() => {
    iniciarSeguimiento();
 
    timerRef.current = setInterval(() => {
      setTiempoRestante((prev) => {
        if (prev <= 1000) {
          detenerEmergencia();
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);
 
    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);
 
  const centrarEnMi = () => {
    if (ubicacionActual && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: ubicacionActual.latitude,
        longitude: ubicacionActual.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };
 
  if (estado === 'obteniendo') {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.morado} />
        <Text style={styles.textoInformativo}>Preparando seguimiento de emergencia...</Text>
      </View>
    );
  }
 
  if (estado === 'error') {
    return (
      <View style={styles.centered}>
        <Text style={styles.textoError}>{errorMsg || 'Error desconocido'}</Text>
        <TouchableOpacity style={styles.botonVolver} onPress={onExit}>
          <Text style={styles.textoBoton}>Volver al inicio</Text>
        </TouchableOpacity>
      </View>
    );
  }
 
  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={
          ubicacionActual
            ? {
                latitude: ubicacionActual.latitude,
                longitude: ubicacionActual.longitude,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }
            : undefined
        }
        showsUserLocation={false}
      >
        {zonasRiesgo.map((zona) => (
          <Polygon
            key={zona.id}
            coordinates={zona.coordinates}
            fillColor={zona.fillColor}
            strokeColor={zona.strokeColor}
            strokeWidth={2}
          />
        ))}
 
        {ubicacionActual && (
          <Marker
            coordinate={{
              latitude: ubicacionActual.latitude,
              longitude: ubicacionActual.longitude,
            }}
            title="Tu ubicación"
            description={enZonaRiesgo ? '¡Estás en una zona de riesgo!' : 'Te estás moviendo'}
            pinColor={enZonaRiesgo ? colors.error : colors.morado}
          />
        )}
 
        {rutaCoordenadas.length > 1 && (
          <Polyline
            coordinates={rutaCoordenadas.map((c) => ({
              latitude: c.latitude,
              longitude: c.longitude,
            }))}
            strokeColor={colors.morado}
            strokeWidth={4}
          />
        )}
      </MapView>
 
      <View style={styles.header}>
        <Text style={styles.temporizador}>
          Tiempo restante: {Math.floor(tiempoRestante / 60000)}:
          {((tiempoRestante % 60000) / 1000).toFixed(0).padStart(2, '0')}
        </Text>
        <TouchableOpacity onPress={detenerEmergencia} style={styles.botonSalir}>
          <Text style={styles.textoBoton}>X</Text>
        </TouchableOpacity>
      </View>
 
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.botonCompartir} onPress={compartirUbicacion}>
          <Text style={styles.textoBoton}>📱 COMPARTIR UBICACIÓN</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botonCentrar} onPress={centrarEnMi}>
          <Text style={styles.textoBoton}>🎯</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
 
const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.rosa,
  },
  textoInformativo: {
    marginTop: 10,
    fontSize: 16,
    color: colors.moradoOscuro,
  },
  textoError: {
    color: colors.error,
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  botonVolver: {
    backgroundColor: colors.morado,
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
  },
  header: {
    position: 'absolute',
    top: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    borderRadius: 30,
  },
  temporizador: {
    color: colors.blanco,
    fontSize: 16,
    fontWeight: 'bold',
  },
  botonSalir: {
    backgroundColor: colors.moradoOscuro,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  botonCompartir: {
    backgroundColor: colors.morado,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 30,
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  botonCentrar: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 55,
    height: 55,
    borderRadius: 27.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBoton: {
    color: colors.blanco,
    fontWeight: 'bold',
    fontSize: 16,
  },
});
 
// ========== COMPONENTE PRINCIPAL ==========
export default function App() {
  const [emergenciaActiva, setEmergenciaActiva] = useState(false);
 
  if (emergenciaActiva) {
    return <EmergencyScreen onExit={() => setEmergenciaActiva(false)} />;
  }
 
  // Ahora la pantalla de inicio es LoginHome 👈 👈
  return <LoginHome onEmergencyPress={() => setEmergenciaActiva(true)} />;  
}