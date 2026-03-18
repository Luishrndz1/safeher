import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { router } from "expo-router";
import { BASE_URL } from "../servidor_url";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  Image,
  Linking,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { colores } from "../../constants/colores";
// Importar la imagen del logo (ajusta la ruta según tu estructura)
const logoImage = require("../../assets/images/SafeHER.jpeg");

const { width } = Dimensions.get("window");

export default function PerfilUsuaria() {
  const [menuVisible, setMenuVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [notificaciones, setNotificaciones] = useState(true);
  const [biometrico, setBiometrico] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [contactos, setContactos] = useState([]);
  const [fotoPerfil, setFotoPerfil] = useState(null);
  const [emergenciaActiva, setEmergenciaActiva] = useState(false);

  // Datos del perfil
  const [perfil, setPerfil] = useState(null);
  // Estados para edición
  const [editNombre, setEditNombre] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editTelefono, setEditTelefono] = useState("");

  useEffect(() => {
    if (perfil) {
      setEditNombre(perfil.nombre);
      setEditEmail(perfil.email);
      setEditTelefono(perfil.telefono);
    }
  }, [perfil]);

  useEffect(() => {
    const cargarFoto = async () => {
      const fotoGuardada = await AsyncStorage.getItem("fotoPerfil");
      if (fotoGuardada) {
        setFotoPerfil(fotoGuardada);
      }
    };

    cargarFoto();
  }, []);

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const headerScale = useRef(new Animated.Value(0.9)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animación de entrada
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(headerScale, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(statsAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
        delay: 300,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        console.log("🟣 Iniciando petición...");

        const token = await AsyncStorage.getItem("usuarioToken");
        console.log("🟣 TOKEN REAL:", token);

        if (!token) {
          console.log("🔴 No hay token guardado");
          return;
        }

        const response = await fetch(`${BASE_URL}/perfil`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        console.log("🟣 Status:", response.status);

        const data = await response.json();
        console.log("🟣 Data:", data);

        if (response.ok) {
          setPerfil({
            id: data.usuario.id, // ⭐ IMPORTANTE
            nombre: data.usuario.nombre,
            email: data.usuario.email,
            telefono: data.usuario.telefono,
            fechaRegistro: "Activa",
            nivelSeguridad: "Alto",
            contactosConfianza:
              data.usuario.contactos?.length || contactos.length,
            comprasRealizadas: 0,
          });

          if (data.usuario.foto) {
            setFotoPerfil(data.usuario.foto);
          }
        }
      } catch (error) {
        console.log("🔴 ERROR FETCH:", error);
      }
    };

    cargarPerfil();
    cargarContactos();
  }, []);

  const cargarContactos = async () => {
    try {
      const token = await AsyncStorage.getItem("usuarioToken");

      const response = await fetch("http:172.20.10.10:3000/contactos", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok) {
        setContactos(data);
      }
    } catch (error) {
      console.log("ERROR CONTACTOS:", error);
    }
  };

  const guardarCambios = () => {
    setPerfil({
      ...perfil,
      nombre: editNombre,
      email: editEmail,
      telefono: editTelefono,
    });
    setEditMode(false);
    Alert.alert("Éxito", "Perfil actualizado correctamente");
  };

  // 📞 Llamar
  const llamarContacto = (telefono) => {
    const numero = telefono.replace(/\D/g, ""); // elimina espacios y símbolos
    Linking.openURL(`tel:${numero}`);
  };

  // 💬 WhatsApp
  const abrirWhatsApp = async (telefono, mensaje) => {
    try {
      const numero = formatearNumero(telefono);

      const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;

      const supported = await Linking.canOpenURL(url);

      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert("Error", "No se pudo abrir WhatsApp");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const enviarEmergencia = async () => {
    try {
      const response = await fetch("http://TU_IP:3000/emergencia", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mensaje: "🚨 Necesito ayuda, estoy en peligro",
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Alerta enviada", "Tus contactos fueron notificados");
      } else {
        Alert.alert("Error", data.error);
      }
    } catch (error) {
      Alert.alert("Error", "No se pudo enviar la alerta");
    }
  };

  const enviarWhatsAppATodos = (ubicacion) => {
    const mensaje =
      "🚨 EMERGENCIA 🚨\nNecesito ayuda.\nMi ubicación:\n" + ubicacion;

    contactos.forEach((contacto) => {
      abrirWhatsApp(contacto.telefono, mensaje);
    });
  };
  // 📍 Ver dirección
  const verDireccion = (direccion) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(direccion)}`;
    Linking.openURL(url);
  };

  // 🚨 Enviar alerta
  const enviarAlerta = async () => {
    const ubicacion = await obtenerUbicacion();

    if (!ubicacion) return;

    const response = await fetch("http://TU-IP:3000/alerta", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        usuaria_id: 1,
        latitud: ubicacion.lat,
        longitud: ubicacion.lng,
      }),
    });

    const data = await response.json();

    Alert.alert(data.mensaje);
  };
  // 🚨 Obtener ubicación
  const obtenerUbicacion = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      Alert.alert("Permiso denegado para ubicación");
      return;
    }

    let location = await Location.getCurrentPositionAsync({});

    return {
      lat: location.coords.latitude,
      lng: location.coords.longitude,
    };
  };
  // 🚨 Enviar SMS a todos los contactos
  const enviarSMSContactos = async () => {
    const ubicacion = await obtenerUbicacion();
    if (!ubicacion) return;

    const mensaje = `🚨 ALERTA: Necesito ayuda urgente.
Mi ubicación:
${ubicacion}`;

    contactos.forEach((contacto) => {
      const numero = contacto.telefono.replace(/\D/g, "");

      Linking.openURL(`sms:${numero}?body=${encodeURIComponent(mensaje)}`);
    });
  };

  const formatearNumero = (telefono) => {
    if (!telefono) return "";

    let numero = telefono.replace(/\D/g, ""); // quitar espacios y símbolos

    // si no tiene código de México lo agrega
    if (!numero.startsWith("52")) {
      numero = "52" + numero;
    }

    return numero;
  };

  // 🚨 BOTÓN DE EMERGENCIA
  const activarEmergencia = async () => {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Permiso de ubicación denegado");
        return;
      }

      const location = await Location.getCurrentPositionAsync({});

      const lat = location.coords.latitude;
      const lon = location.coords.longitude;

      const ubicacion = `https://maps.google.com/?q=${lat},${lon}`;

      const mensaje =
        "🚨 EMERGENCIA 🚨\nNecesito ayuda.\nMi ubicación:\n" + ubicacion;

      const token = await AsyncStorage.getItem("usuarioToken");

      // Guardar alerta en servidor
      await fetch(`${BASE_URL}/alerta-emergencia`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          latitud: lat,
          longitud: lon,
          mensaje: mensaje,
        }),
      });

      // 🚨 ENVIAR WHATSAPP A TODOS LOS CONTACTOS
      contactos.forEach((contacto) => {
        const numero = contacto.telefono.replace(/\D/g, "");

        const url = `https://wa.me/52${numero}?text=${encodeURIComponent(mensaje)}`;

        Linking.openURL(url);
      });

      Alert.alert(
        "🚨 Emergencia activada",
        "Se enviaron mensajes a tus contactos",
      );
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "No se pudo enviar la alerta");
    }
  };
  // 🚨 Llamar al contacto principal
  const llamarContactoPrincipal = () => {
    const principal = contactos.find((c) => c.es_principal);

    if (!principal) {
      Alert.alert("Error", "No hay contacto principal");
      return;
    }

    const numero = principal.telefono.replace(/\D/g, "");

    Linking.openURL(`tel:${numero}`);
  };

  const cancelarEdicion = () => {
    setEditNombre(perfil?.nombre);
    setEditEmail(perfil?.email);
    setEditTelefono(perfil?.telefono);
    setEditMode(false);
  };

  const cerrarSesion = () => {
    Alert.alert("Cerrar Sesión", "¿Estás segura que deseas cerrar sesión?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar Sesión",
        onPress: () => router.replace("/"),
        style: "destructive",
      },
    ]);
  };

  const irAEditarPerfil = () => {
    setEditMode(true);
  };

  const elegirFoto = async () => {
    const permiso = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permiso.granted) {
      Alert.alert("Permiso requerido");
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (resultado.canceled) return;

    const uri = resultado.assets[0].uri;
    setFotoPerfil(uri);

    const formData = new FormData();

    formData.append("image", {
      uri: uri,
      name: "foto.jpg",
      type: "image/jpeg",
    });

    formData.append("id", perfil.id);

    const response = await fetch(`${BASE_URL}/upload-profile`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      Alert.alert("Foto actualizada");
      setFotoPerfil(data.image);
    }
  };

  if (!perfil) {
    return (
      <SafeAreaView
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <Text>Cargando perfil...</Text>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={colores.rosaClaro} barStyle="dark-content" />

      {/* Navbar */}
      <Animated.View
        style={[
          styles.navbar,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.navbarContainer}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Image
              source={logoImage}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => setMenuVisible(true)}
          >
            <Text style={styles.menuIcon}>☰</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      {/* Menú Modal */}
      <Modal
        visible={menuVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setMenuVisible(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuVisible(false);
                router.push("/");
              }}
            >
              <Text style={styles.modalItemText}>🏠 Inicio</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuVisible(false);
                router.push("/perfil/usuaria");
              }}
            >
              <Text style={styles.modalItemText}>👤 Mi Perfil</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuVisible(false);
                router.push("/contactos-confianza");
              }}
            >
              <Text style={styles.modalItemText}>
                👥 Contactos de Confianza
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuVisible(false);
                router.push("/compras");
              }}
            >
              <Text style={styles.modalItemText}>🛍️ Mis Compras</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuVisible(false);
                router.push("/configuracion");
              }}
            >
              <Text style={styles.modalItemText}>⚙️ Configuración</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuVisible(false);
                router.push("/ayuda");
              }}
            >
              <Text style={styles.modalItemText}>❓ Ayuda</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalItem, styles.modalCerrarSesion]}
              onPress={cerrarSesion}
            >
              <Text style={styles.modalCerrarSesionText}>🚪 Cerrar Sesión</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header del Perfil */}
        <Animated.View
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ scale: headerScale }],
            },
          ]}
        >
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              {fotoPerfil ? (
                <Image
                  source={{
                    uri:
                      fotoPerfil && fotoPerfil.startsWith("file")
                        ? fotoPerfil
                        : `http://172.20.10.1:3000/uploads/${fotoPerfil}`,
                  }}
                  style={{ width: 100, height: 100, borderRadius: 50 }}
                />
              ) : (
                <Text style={styles.avatarText}>👤</Text>
              )}
            </View>

            <TouchableOpacity style={styles.cameraButton} onPress={elegirFoto}>
              <Text style={styles.cameraIcon}>📷</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.nombreUsuario}>{perfil?.nombre}</Text>

          <Text style={styles.nivelSeguridad}>
            🔒 Nivel de Seguridad: {perfil?.nivelSeguridad}
          </Text>

          <TouchableOpacity style={styles.editButton} onPress={irAEditarPerfil}>
            <Text style={styles.editButtonText}>✏️ Editar Perfil</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Estadísticas Rápidas */}
        <Animated.View
          style={[
            styles.statsContainer,
            {
              opacity: statsAnim,
              transform: [
                {
                  translateY: statsAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{perfil?.contactosConfianza}</Text>
            <Text style={styles.statLabel}>Contactos de Confianza</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{perfil?.comprasRealizadas}</Text>
            <Text style={styles.statLabel}>Compras Realizadas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Alertas Enviadas</Text>
          </View>
        </Animated.View>

        {/* Información Personal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Información Personal</Text>

          {!editMode ? (
            // Modo Vista
            <View style={styles.infoContainer}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>📧 Email:</Text>
                <Text style={styles.infoValue}>{perfil?.email}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>📱 Teléfono:</Text>
                <Text style={styles.infoValue}>{perfil?.telefono}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>📅 Miembro desde:</Text>
                <Text style={styles.infoValue}>{perfil?.fechaRegistro}</Text>
              </View>
            </View>
          ) : (
            // Modo Edición
            <View style={styles.editContainer}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nombre Completo</Text>
                <TextInput
                  style={styles.input}
                  value={editNombre}
                  onChangeText={setEditNombre}
                  placeholder="Tu nombre"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Correo Electrónico</Text>
                <TextInput
                  style={styles.input}
                  value={editEmail}
                  onChangeText={setEditEmail}
                  placeholder="tu@email.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Teléfono</Text>
                <TextInput
                  style={styles.input}
                  value={editTelefono}
                  onChangeText={setEditTelefono}
                  placeholder="+52 555 123 4567"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.editButtons}>
                <TouchableOpacity
                  style={[styles.button, styles.cancelButton]}
                  onPress={cancelarEdicion}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.button, styles.saveButton]}
                  onPress={guardarCambios}
                >
                  <Text style={styles.saveButtonText}>Guardar Cambios</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Contactos de Emergencia */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>🚨 Contactos de Emergencia</Text>
            <TouchableOpacity
              onPress={() => router.push("/contactos-confianza")}
            >
              <Text style={styles.verTodos}>Ver todos →</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.contactosScroll}
          >
            {contactos.map((item) => (
              <View key={item.id} style={styles.contactoCard}>
                <View style={styles.contactoAvatar}>
                  <Text style={styles.contactoAvatarText}>👤</Text>
                </View>

                <Text style={styles.contactoNombre}>{item.nombre}</Text>

                <Text style={styles.contactoRelacion}>
                  {item.parentesco || "Contacto"}
                </Text>

                <TouchableOpacity
                  style={styles.contactoBoton}
                  onPress={() => llamarContacto(item.telefono)}
                >
                  <Text style={styles.contactoBotonText}>📞 Llamar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.contactoBoton}
                  onPress={() => enviarWhatsApp(item.telefono)}
                >
                  <Text style={styles.contactoBotonText}>💬 WhatsApp</Text>
                </TouchableOpacity>

                {item.direccion && (
                  <TouchableOpacity
                    style={styles.contactoBoton}
                    onPress={() => verDireccion(item.direccion)}
                  >
                    <Text style={styles.contactoBotonText}>📍 Dirección</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.contactoBotonAlerta}
                  onPress={() => enviarAlerta(item.telefono)}
                >
                  <Text style={styles.contactoBotonText}>🚨 Alerta</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Configuración Rápida */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Configuración Rápida</Text>

          <View style={styles.configItem}>
            <View style={styles.configInfo}>
              <Text style={styles.configIcon}>🔔</Text>
              <Text style={styles.configText}>Notificaciones</Text>
            </View>
            <Switch
              value={notificaciones}
              onValueChange={setNotificaciones}
              trackColor={{ false: colores.grisClaro, true: colores.morado }}
              thumbColor={colores.blanco}
            />
          </View>

          <View style={styles.configItem}>
            <View style={styles.configInfo}>
              <Text style={styles.configIcon}>🔒</Text>
              <Text style={styles.configText}>Acceso Biométrico</Text>
            </View>
            <Switch
              value={biometrico}
              onValueChange={setBiometrico}
              trackColor={{ false: colores.grisClaro, true: colores.morado }}
              thumbColor={colores.blanco}
            />
          </View>

          <View style={styles.configItem}>
            <View style={styles.configInfo}>
              <Text style={styles.configIcon}>🌙</Text>
              <Text style={styles.configText}>Modo Oscuro</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
              trackColor={{ false: colores.grisClaro, true: colores.morado }}
              thumbColor={colores.blanco}
            />
          </View>
        </View>

        {/* Botón de Emergencia Rápido */}
        <TouchableOpacity
          style={styles.botonEmergencia}
          onPress={activarEmergencia}
        >
          <Text style={styles.textoEmergencia}>🚨 BOTÓN DE EMERGENCIA</Text>
        </TouchableOpacity>
        {/* Botón Cerrar Sesión */}
        <TouchableOpacity style={styles.logoutButton} onPress={cerrarSesion}>
          <Text style={styles.logoutIcon}>🚪</Text>
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>

        {/* Espacio inferior */}
        <View style={styles.bottomSpace} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colores.rosaClaro,
  },
  navbar: {
    backgroundColor: colores.blanco,
    borderBottomWidth: 1,
    borderBottomColor: colores.rosaClaro,
    paddingVertical: 10,
  },
  navbarContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  backButton: {
    padding: 8,
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  backIcon: {
    fontSize: 28,
    color: colores.moradoOscuro,
  },
  logoContainer: {
    flex: 1,
    alignItems: "center",
  },
  logoImage: {
    width: 120,
    height: 40,
  },
  menuButton: {
    padding: 8,
    backgroundColor: colores.rosaClaro,
    borderRadius: 12,
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  menuIcon: {
    fontSize: 24,
    color: colores.moradoOscuro,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: colores.blanco,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    minHeight: 400,
  },
  modalClose: {
    alignSelf: "flex-end",
    padding: 10,
  },
  modalCloseText: {
    fontSize: 24,
    color: colores.gris,
  },
  modalItem: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colores.rosaClaro,
  },
  modalItemText: {
    fontSize: 18,
    color: colores.moradoOscuro,
  },
  modalCerrarSesion: {
    marginTop: 10,
    borderBottomWidth: 0,
    backgroundColor: colores.rosaClaro,
    borderRadius: 10,
  },
  modalCerrarSesionText: {
    fontSize: 18,
    color: colores.moradoOscuro,
    fontWeight: "600",
    textAlign: "center",
  },
  header: {
    alignItems: "center",
    padding: 20,
    backgroundColor: colores.blanco,
    margin: 20,
    borderRadius: 30,
    shadowColor: colores.moradoOscuro,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 5,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 15,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colores.lila,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: colores.morado,
  },
  avatarText: {
    fontSize: 40,
  },
  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: colores.morado,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colores.blanco,
  },
  cameraIcon: {
    fontSize: 16,
    color: colores.blanco,
  },
  nombreUsuario: {
    fontSize: 24,
    fontWeight: "700",
    color: colores.moradoOscuro,
    marginBottom: 5,
  },
  nivelSeguridad: {
    fontSize: 14,
    color: colores.morado,
    marginBottom: 15,
  },
  editButton: {
    backgroundColor: colores.lila,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colores.morado,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: colores.moradoOscuro,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: colores.blanco,
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
    flex: 1,
    marginHorizontal: 5,
    shadowColor: colores.moradoOscuro,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "800",
    color: colores.moradoOscuro,
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: colores.gris,
    textAlign: "center",
  },
  section: {
    backgroundColor: colores.blanco,
    margin: 20,
    marginTop: 0,
    marginBottom: 20,
    padding: 20,
    borderRadius: 20,
    shadowColor: colores.moradoOscuro,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colores.moradoOscuro,
  },
  verTodos: {
    fontSize: 14,
    color: colores.morado,
    fontWeight: "600",
  },
  infoContainer: {
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 14,
    color: colores.gris,
    width: 90,
  },
  infoValue: {
    fontSize: 14,
    color: colores.moradoOscuro,
    fontWeight: "500",
    flex: 1,
  },
  editContainer: {
    gap: 15,
  },
  inputGroup: {
    gap: 5,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colores.moradoOscuro,
  },
  input: {
    backgroundColor: colores.rosaClaro,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: colores.moradoOscuro,
    borderWidth: 1,
    borderColor: colores.rosa,
  },
  editButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },

  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginHorizontal: 5,
  },

  cancelButton: {
    backgroundColor: colores.grisClaro,
  },

  cancelButtonText: {
    color: colores.moradoOscuro,
    fontWeight: "600",
  },

  saveButton: {
    backgroundColor: colores.morado,
  },

  saveButtonText: {
    color: colores.blanco,
    fontWeight: "600",
  },

  contactosScroll: {
    marginTop: 10,
  },

  contactoCard: {
    backgroundColor: colores.rosaClaro,
    borderRadius: 15,
    padding: 15,
    marginRight: 15,
    width: 180,
    alignItems: "center",
  },

  contactoAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colores.lila,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  contactoAvatarText: {
    fontSize: 24,
  },

  contactoNombre: {
    fontWeight: "700",
    color: colores.moradoOscuro,
  },

  contactoRelacion: {
    fontSize: 12,
    color: colores.gris,
    marginBottom: 10,
  },

  contactoBoton: {
    backgroundColor: colores.morado,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginTop: 5,
  },

  contactoBotonAlerta: {
    backgroundColor: "#ff4d4d",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginTop: 5,
  },

  contactoBotonText: {
    color: colores.blanco,
    fontSize: 12,
    fontWeight: "600",
  },

  botonEmergencia: {
    backgroundColor: "#ff1a1a",
    marginHorizontal: 20,
    padding: 18,
    borderRadius: 20,
    alignItems: "center",
    marginTop: 10,
  },

  botonEmergenciaIcon: {
    fontSize: 30,
    marginBottom: 5,
    color: "white",
  },

  botonEmergenciaText: {
    color: "white",
    fontWeight: "800",
    fontSize: 16,
  },

  logoutButton: {
    backgroundColor: colores.blanco,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 15,
    margin: 20,
    borderRadius: 15,
  },

  logoutIcon: {
    fontSize: 18,
    marginRight: 8,
  },

  logoutText: {
    fontWeight: "600",
    color: colores.moradoOscuro,
  },

  bottomSpace: {
    height: 40,
  },
});
