import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  FlatList,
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
import { BASE_URL } from "../servidor_url";
// Importar la imagen del logo
const logoImage = require("../../assets/images/SafeHER.jpeg");

const { width } = Dimensions.get("window");

// Tipo para contacto de emergencia
type ContactoEmergencia = {
  id: string;
  nombre: string;
  telefono: string;
  parentesco: string;
  email?: string;
  direccion?: string;
  notificacionesActivas: boolean;
  esPrincipal: boolean;
  foto?: string;
};

export default function ContactosConfianza() {
  const [menuVisible, setMenuVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalEliminarVisible, setModalEliminarVisible] = useState(false);
  const [selectedContacto, setSelectedContacto] =
    useState<ContactoEmergencia | null>(null);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [searchText, setSearchText] = useState("");

  // Estado para el formulario
  const [formData, setFormData] = useState({
    nombre: "",
    telefono: "",
    parentesco: "",
    email: "",
    direccion: "",
    notificacionesActivas: true,
    esPrincipal: false,
  });

  // Lista de contactos de ejemplo
  const [contactos, setContactos] = useState<ContactoEmergencia[]>([]);
  const obtenerToken = async () => {
    const token = await AsyncStorage.getItem("usuarioToken");
    return token;
  };
  const cargarContactos = async () => {
    const token = await obtenerToken();
    try {
      const response = await fetch(`${BASE_URL}/contactos`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        const contactosFormateados = data.map((c: any) => ({
          id: c.id.toString(),
          nombre: c.nombre,
          telefono: c.telefono,
          parentesco: c.parentesco,
          email: c.email,
          direccion: c.direccion,
          notificacionesActivas: c.notificaciones_activas,
          esPrincipal: c.es_principal,
        }));

        setContactos(contactosFormateados);
      } else {
        Alert.alert("Error", data.error);
      }
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "No se pudieron cargar los contactos");
    }
  };

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const modalScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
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
    ]).start();

    cargarContactos(); // 🔥 AQUÍ
  }, []);

  // Filtrar contactos por búsqueda
  const contactosFiltrados = contactos.filter(
    (contacto) =>
      contacto.nombre.toLowerCase().includes(searchText.toLowerCase()) ||
      contacto.telefono.includes(searchText) ||
      contacto.parentesco.toLowerCase().includes(searchText.toLowerCase()),
  );

  const abrirModalNuevo = () => {
    setModoEdicion(false);
    setFormData({
      nombre: "",
      telefono: "",
      parentesco: "",
      email: "",
      direccion: "",
      notificacionesActivas: true,
      esPrincipal: false,
    });
    setModalVisible(true);

    // Animación del modal
    Animated.spring(modalScale, {
      toValue: 1,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const abrirModalEditar = (contacto: ContactoEmergencia) => {
    setModoEdicion(true);
    setSelectedContacto(contacto);
    setFormData({
      nombre: contacto.nombre,
      telefono: contacto.telefono,
      parentesco: contacto.parentesco,
      email: contacto.email || "",
      direccion: contacto.direccion || "",
      notificacionesActivas: contacto.notificacionesActivas,
      esPrincipal: contacto.esPrincipal,
    });
    setModalVisible(true);

    Animated.spring(modalScale, {
      toValue: 1,
      friction: 5,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  const abrirModalEliminar = (contacto: ContactoEmergencia) => {
    setSelectedContacto(contacto);
    setModalEliminarVisible(true);
  };

  const cerrarModal = () => {
    Animated.timing(modalScale, {
      toValue: 0.8,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setSelectedContacto(null);
    });
  };

  const validarFormulario = (): boolean => {
    if (!formData.nombre.trim()) {
      Alert.alert("Error", "El nombre es requerido");
      return false;
    }
    if (!formData.telefono.trim()) {
      Alert.alert("Error", "El teléfono es requerido");
      return false;
    }
    if (!formData.parentesco.trim()) {
      Alert.alert("Error", "El parentesco es requerido");
      return false;
    }
    // Validación básica de teléfono (opcional)
    const telefonoRegex =
      /^[\+]?[(]?[0-9]{1,3}[)]?[-\s\.]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,4}$/;
    if (!telefonoRegex.test(formData.telefono)) {
      Alert.alert("Error", "El formato del teléfono no es válido");
      return false;
    }
    return true;
  };

  const guardarContacto = async () => {
    if (!validarFormulario()) return;

    try {
      const token = await obtenerToken();

      if (modoEdicion && selectedContacto) {
        const response = await fetch(
          `${BASE_URL}/contactos/${selectedContacto.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(formData),
          },
        );

        const data = await response.json();
        if (!response.ok) throw new Error(data.error);

        Alert.alert("Éxito", "Contacto actualizado 💜");
      } else {
        const response = await fetch(`${BASE_URL}/contactos`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formData),
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.error);

        Alert.alert("Éxito", "Contacto agregado 💜");
      }

      cerrarModal();
      cargarContactos();
    } catch (error: any) {
      console.log(error);
      Alert.alert("Error", error.message || "No se pudo guardar");
    }
  };

  const eliminarContacto = async () => {
    if (!selectedContacto) return;

    try {
      const token = await obtenerToken();
      await fetch(`${BASE_URL}/contactos/${selectedContacto.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setModalEliminarVisible(false);
      cargarContactos();
      Alert.alert("Éxito", "Contacto eliminado 💜");
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "No se pudo eliminar el contacto");
    }
  };

  const setComoPrincipal = (id: string) => {
    setContactos(
      contactos.map((c) => ({
        ...c,
        esPrincipal: c.id === id,
      })),
    );
  };
  const toggleNotificaciones = (id: string) => {
    setContactos(
      contactos.map((c) =>
        c.id === id
          ? { ...c, notificacionesActivas: !c.notificacionesActivas }
          : c,
      ),
    );
  };

  const llamarContacto = async (telefono: string) => {
    const numero = telefono.replace(/\D/g, "");

    const url = `tel:${numero}`;

    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert("Error", "No se pudo abrir la llamada");
    }
  };

  const abrirWhatsApp = async (telefono: string) => {
    const numero = telefono.replace(/\D/g, "");

    const mensaje = "🚨 Hola, necesito ayuda";

    const url = `https://wa.me/52${numero}?text=${encodeURIComponent(mensaje)}`;

    const supported = await Linking.canOpenURL(url);

    if (supported) {
      Linking.openURL(url);
    } else {
      Alert.alert("Error", "No se pudo abrir WhatsApp");
    }
  };

  const enviarMensaje = (telefono: string) => {
    const numero = telefono.replace(/\D/g, "");
    Linking.openURL(`sms:${numero}`);
  };

  const activarEmergencia = async () => {
    try {
      // 1️⃣ Obtener ubicación
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Error", "Permiso de ubicación denegado");
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const lat = location.coords.latitude;
      const lon = location.coords.longitude;

      const ubicacion = `https://maps.google.com/?q=${lat},${lon}`;

      const mensaje =
        "🚨 EMERGENCIA 🚨\nNecesito ayuda. Mi ubicación es:\n" + ubicacion;

      // 2️⃣ Enviar SMS a todos
      contactos.forEach((contacto) => {
        const numero = contacto.telefono.replace(/\D/g, "");
        Linking.openURL(`sms:${numero}?body=${encodeURIComponent(mensaje)}`);
      });

      // 3️⃣ Llamar al contacto principal
      const principal = contactos.find((c) => c.esPrincipal);

      if (principal) {
        const numero = principal.telefono.replace(/\D/g, "");
        Linking.openURL(`tel:${numero}`);
      }

      // 4️⃣ Abrir WhatsApp con el primer contacto
      if (contactos.length > 0) {
        const numero = contactos[0].telefono.replace(/\D/g, "");
        const url = `https://wa.me/52${numero}?text=${encodeURIComponent(
          mensaje,
        )}`;

        Linking.openURL(url);
      }

      Alert.alert("🚨 Emergencia enviada", "Se notificó a tus contactos");
    } catch (error) {
      console.log(error);
      Alert.alert("Error", "No se pudo enviar la alerta");
    }
  };

  const renderContacto = ({ item }: { item: ContactoEmergencia }) => (
    <Animated.View style={styles.contactoCard}>
      <View style={styles.contactoHeader}>
        <View style={styles.contactoInfo}>
          <View style={styles.contactoAvatar}>
            <Text style={styles.contactoAvatarText}>{item.foto || "👤"}</Text>
          </View>
          <View style={styles.contactoDetalles}>
            <View style={styles.contactoNombreContainer}>
              <Text style={styles.contactoNombre}>{item.nombre}</Text>
              {item.esPrincipal && (
                <View style={styles.badgePrincipal}>
                  <Text style={styles.badgePrincipalText}>⭐ Principal</Text>
                </View>
              )}
            </View>
            <Text style={styles.contactoParentesco}>{item.parentesco}</Text>
            <Text style={styles.contactoTelefono}>{item.telefono}</Text>
          </View>
        </View>

        <View style={styles.contactoAcciones}>
          <TouchableOpacity
            style={styles.accionBoton}
            onPress={() => llamarContacto(item.telefono)}
          >
            <Text style={styles.accionIcono}>📞</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.accionBoton}
            onPress={() => enviarMensaje(item.telefono)}
          >
            <Text style={styles.accionIcono}>💬</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.accionBoton}
            onPress={() => abrirModalEditar(item)}
          >
            <Text style={styles.accionIcono}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.accionBoton, styles.accionEliminar]}
            onPress={() => abrirModalEliminar(item)}
          >
            <Text style={styles.accionIcono}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.contactoFooter}>
        <View style={styles.notificacionesContainer}>
          <Text style={styles.notificacionesTexto}>Notificaciones</Text>
          <Switch
            value={item.notificacionesActivas}
            onValueChange={() => toggleNotificaciones(item.id)}
            trackColor={{ false: colores.grisClaro, true: colores.morado }}
            thumbColor={colores.blanco}
          />
        </View>

        {!item.esPrincipal && (
          <TouchableOpacity
            style={styles.principalButton}
            onPress={() => setComoPrincipal(item.id)}
          >
            <Text style={styles.principalButtonText}>
              Marcar como principal
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {item.direccion && (
        <Text style={styles.extraTexto}>📍 {item.direccion}</Text>
      )}
    </Animated.View>
  );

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
                router.push("/configuracion");
              }}
            >
              <Text style={styles.modalItemText}>⚙️ Configuración</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Header con título y búsqueda */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>👥 Contactos de Confianza</Text>
        <Text style={styles.headerSubtitle}>
          {contactos.length} {contactos.length === 1 ? "contacto" : "contactos"}{" "}
          registrados
        </Text>
      </View>

      {/* Barra de búsqueda */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nombre, teléfono o parentesco..."
          placeholderTextColor={colores.gris}
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText.length > 0 && (
          <TouchableOpacity onPress={() => setSearchText("")}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Botón para agregar nuevo contacto */}
      <TouchableOpacity style={styles.addButton} onPress={abrirModalNuevo}>
        <Text style={styles.addButtonIcon}>+</Text>
        <Text style={styles.addButtonText}>Agregar Contacto de Confianza</Text>
      </TouchableOpacity>

      {/* Lista de contactos */}
      <FlatList
        data={contactosFiltrados}
        renderItem={renderContacto}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>👥</Text>
            <Text style={styles.emptyTitle}>No hay contactos</Text>
            <Text style={styles.emptyText}>
              {searchText
                ? "No se encontraron contactos con esa búsqueda"
                : "Agrega tu primer contacto de confianza"}
            </Text>
          </View>
        }
      />

      {/* Modal para crear/editar contacto */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="none"
        onRequestClose={cerrarModal}
      >
        <View style={styles.modalOverlay}>
          <Animated.View
            style={[
              styles.modalFormContent,
              {
                transform: [{ scale: modalScale }],
              },
            ]}
          >
            <View style={styles.modalFormHeader}>
              <Text style={styles.modalFormTitle}>
                {modoEdicion ? "✏️ Editar Contacto" : "➕ Nuevo Contacto"}
              </Text>
              <TouchableOpacity onPress={cerrarModal}>
                <Text style={styles.modalFormClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.formGroup}>
                <View style={{ flexDirection: "row" }}>
                  <Text style={styles.formLabel}>Nombre completo </Text>
                  <Text style={styles.required}>*</Text>
                </View>

                <TextInput
                  style={styles.formInput}
                  value={formData.nombre}
                  onChangeText={(text) =>
                    setFormData({ ...formData, nombre: text })
                  }
                  placeholder="Ej: María González"
                  placeholderTextColor={colores.gris}
                />
              </View>

              <View style={styles.formGroup}>
                <View style={{ flexDirection: "row" }}>
                  <Text style={styles.formLabel}>Teléfono </Text>
                  <Text style={styles.required}>*</Text>
                </View>
                <TextInput
                  style={styles.formInput}
                  value={formData.telefono}
                  onChangeText={(text) =>
                    setFormData({ ...formData, telefono: text })
                  }
                  placeholder="Ej: +52 555 123 4567"
                  placeholderTextColor={colores.gris}
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.formGroup}>
                <View style={{ flexDirection: "row" }}>
                  <Text style={styles.formLabel}>Parentesco </Text>
                  <Text style={styles.required}>*</Text>
                </View>
                <TextInput
                  style={styles.formInput}
                  value={formData.parentesco}
                  onChangeText={(text) =>
                    setFormData({ ...formData, parentesco: text })
                  }
                  placeholder="Ej: Madre, Hermana, Amiga..."
                  placeholderTextColor={colores.gris}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Email (opcional)</Text>
                <TextInput
                  style={styles.formInput}
                  value={formData.email}
                  onChangeText={(text) =>
                    setFormData({ ...formData, email: text })
                  }
                  placeholder="Ej: contacto@email.com"
                  placeholderTextColor={colores.gris}
                  keyboardType="-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Dirección (opcional)</Text>
                <TextInput
                  style={[styles.formInput, styles.textArea]}
                  value={formData.direccion}
                  onChangeText={(text) =>
                    setFormData({ ...formData, direccion: text })
                  }
                  placeholder="Ej: Colonia Roma, CDMX"
                  placeholderTextColor={colores.gris}
                  multiline
                  numberOfLines={2}
                />
              </View>

              <View style={styles.formSwitch}>
                <Text style={styles.formSwitchLabel}>
                  Activar notificaciones
                </Text>
                <Switch
                  value={formData.notificacionesActivas}
                  onValueChange={(value) =>
                    setFormData({ ...formData, notificacionesActivas: value })
                  }
                  trackColor={{
                    false: colores.grisClaro,
                    true: colores.morado,
                  }}
                  thumbColor={colores.blanco}
                />
              </View>

              <View style={styles.formSwitch}>
                <Text style={styles.formSwitchLabel}>
                  Marcar como contacto principal
                </Text>
                <Switch
                  value={formData.esPrincipal}
                  onValueChange={(value) =>
                    setFormData({ ...formData, esPrincipal: value })
                  }
                  trackColor={{
                    false: colores.grisClaro,
                    true: colores.morado,
                  }}
                  thumbColor={colores.blanco}
                />
              </View>

              <View style={styles.formButtons}>
                <TouchableOpacity
                  style={[styles.formButton, styles.cancelButton]}
                  onPress={cerrarModal}
                >
                  <Text style={styles.cancelButtonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.formButton, styles.saveButton]}
                  onPress={guardarContacto}
                >
                  <Text style={styles.saveButtonText}>
                    {modoEdicion ? "Actualizar" : "Guardar"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>

      {/* Modal de confirmación para eliminar */}
      <Modal
        visible={modalEliminarVisible}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalConfirmContent}>
            <Text style={styles.modalConfirmIcon}>🗑️</Text>
            <Text style={styles.modalConfirmTitle}>Eliminar Contacto</Text>
            <Text style={styles.modalConfirmText}>
              ¿Estás segura que deseas eliminar a {selectedContacto?.nombre}?
              Esta acción no se puede deshacer.
            </Text>

            <View style={styles.modalConfirmButtons}>
              <TouchableOpacity
                style={[styles.modalConfirmButton, styles.cancelButton]}
                onPress={() => setModalEliminarVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirmButton, styles.deleteButton]}
                onPress={eliminarContacto}
              >
                <Text style={styles.deleteButtonText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <TouchableOpacity
        style={styles.botonEmergencia}
        onPress={activarEmergencia}
      >
        <Text style={styles.textoEmergencia}>🚨 BOTÓN DE EMERGENCIA</Text>
      </TouchableOpacity>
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
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  botonEmergencia: {
    backgroundColor: "#ff0033",
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
    margin: 20,
  },

  textoEmergencia: {
    color: "white",
    fontWeight: "bold",
    fontSize: 18,
  },
  modalContent: {
    backgroundColor: colores.blanco,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    minHeight: 300,
    width: "100%",
  },
  modalFormContent: {
    backgroundColor: colores.blanco,
    borderRadius: 30,
    padding: 20,
    width: "100%",
    maxHeight: "80%",
  },
  modalFormHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalFormTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colores.moradoOscuro,
  },
  modalFormClose: {
    fontSize: 24,
    color: colores.gris,
    padding: 5,
  },
  modalConfirmContent: {
    backgroundColor: colores.blanco,
    borderRadius: 30,
    padding: 30,
    width: "90%",
    alignItems: "center",
  },
  modalConfirmIcon: {
    fontSize: 50,
    marginBottom: 15,
  },
  modalConfirmTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colores.moradoOscuro,
    marginBottom: 10,
  },
  modalConfirmText: {
    fontSize: 14,
    color: colores.gris,
    textAlign: "center",
    marginBottom: 25,
    lineHeight: 20,
  },
  modalConfirmButtons: {
    flexDirection: "row",
    gap: 15,
    width: "100%",
  },
  modalConfirmButton: {
    flex: 1,
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
  },
  deleteButton: {
    backgroundColor: colores.error,
  },
  deleteButtonText: {
    color: colores.negro,
    fontWeight: "600",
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
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: colores.moradoOscuro,
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colores.gris,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colores.blanco,
    marginHorizontal: 20,
    marginBottom: 15,
    paddingHorizontal: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colores.rosa,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 10,
    color: colores.gris,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 14,
    color: colores.moradoOscuro,
  },
  clearIcon: {
    fontSize: 18,
    color: colores.gris,
    padding: 5,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colores.morado,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    borderRadius: 50,
    gap: 10,
    shadowColor: colores.morado,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  addButtonIcon: {
    fontSize: 24,
    color: colores.blanco,
    fontWeight: "300",
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colores.blanco,
  },
  listContainer: {
    padding: 20,
    paddingTop: 0,
  },
  contactoCard: {
    backgroundColor: colores.blanco,
    borderRadius: 20,
    padding: 15,
    marginBottom: 15,
    shadowColor: colores.moradoOscuro,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  contactoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  contactoInfo: {
    flexDirection: "row",
    flex: 1,
    gap: 12,
  },
  contactoAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colores.lila,
    justifyContent: "center",
    alignItems: "center",
  },
  contactoAvatarText: {
    fontSize: 24,
  },
  contactoDetalles: {
    flex: 1,
  },
  contactoNombreContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
    flexWrap: "wrap",
  },
  contactoNombre: {
    fontSize: 16,
    fontWeight: "700",
    color: colores.moradoOscuro,
  },
  badgePrincipal: {
    backgroundColor: colores.amarillo,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgePrincipalText: {
    fontSize: 10,
    fontWeight: "600",
    color: colores.moradoOscuro,
  },
  contactoParentesco: {
    fontSize: 13,
    color: colores.morado,
    marginBottom: 2,
  },
  contactoTelefono: {
    fontSize: 13,
    color: colores.gris,
  },
  contactoAcciones: {
    flexDirection: "row",
    gap: 8,
  },
  accionBoton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colores.rosaClaro,
    justifyContent: "center",
    alignItems: "center",
  },
  accionEliminar: {
    backgroundColor: colores.rosaClaro,
  },
  accionIcono: {
    fontSize: 16,
  },
  contactoFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: colores.rosaClaro,
  },
  notificacionesContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  notificacionesTexto: {
    fontSize: 13,
    color: colores.gris,
  },
  principalButton: {
    backgroundColor: colores.lila,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  principalButtonText: {
    fontSize: 12,
    color: colores.moradoOscuro,
    fontWeight: "600",
  },
  contactoExtra: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colores.rosaClaro,
    gap: 5,
  },
  extraTexto: {
    fontSize: 12,
    color: colores.gris,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 15,
    opacity: 0.5,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colores.gris,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colores.gris,
    textAlign: "center",
  },
  formGroup: {
    marginBottom: 15,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colores.moradoOscuro,
    marginBottom: 5,
  },
  required: {
    color: colores.rojo,
  },
  formInput: {
    backgroundColor: colores.rosaClaro,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: colores.moradoOscuro,
    borderWidth: 1,
    borderColor: colores.rosa,
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: "top",
  },
  formSwitch: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colores.rosaClaro,
  },
  formSwitchLabel: {
    fontSize: 14,
    color: colores.moradoOscuro,
  },
  formButtons: {
    flexDirection: "row",
    gap: 15,
    marginTop: 20,
    marginBottom: 10,
  },
  formButton: {
    flex: 1,
    padding: 15,
    borderRadius: 15,
    alignItems: "center",
  },
  saveButton: {
    backgroundColor: colores.morado,
  },
  saveButtonText: {
    color: colores.blanco,
    fontWeight: "600",
  },
  cancelButton: {
    backgroundColor: colores.rosaClaro,
    borderWidth: 1,
    borderColor: colores.rosa,
  },
  cancelButtonText: {
    color: colores.moradoOscuro,
    fontWeight: "600",
  },
});
