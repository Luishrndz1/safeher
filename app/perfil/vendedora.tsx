import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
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
import { BASE_URL } from "../servidor_url";
import { colores } from "../../constants/colores";
// Importar la imagen del logo
const logoImage = require("../../assets/images/SafeHER.jpeg");

const { width } = Dimensions.get("window");

// Tipo para productos
type Producto = {
  id: string;
  nombre: string;
  precio: number;
  stock: number;
  vendidos: number;
  imagen: string;
  estado: "activo" | "agotado" | "pausado";
};

// Tipo para reseñas
type Resena = {
  id: string;
  usuario: string;
  avatar: string;
  calificacion: number;
  comentario: string;
  fecha: string;
};

export default function PerfilVendedora() {
  const [menuVisible, setMenuVisible] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [notificaciones, setNotificaciones] = useState(true);
  const [modoVacaciones, setModoVacaciones] = useState(false);
  const [aceptarPagos, setAceptarPagos] = useState(true);
  const [selectedTab, setSelectedTab] = useState<
    "productos" | "ventas" | "resenas"
  >("productos");

  // Datos del perfil de vendedora
  const [perfil, setPerfil] = useState({
    nombreNegocio: "",
    nombreVendedora: "",
    email: "",
    telefono: "",
    direccion: "",
    descripcion: "",
    fechaRegistro: "",
    nivelVendedora: "",
    calificacion: 0,
    totalVentas: 0,
    totalProductos: 0,
    seguidores: 0,
  });

  // Estados para edición
  const [editNombreNegocio, setEditNombreNegocio] = useState(
    perfil.nombreNegocio,
  );
  const [editNombreVendedora, setEditNombreVendedora] = useState(
    perfil.nombreVendedora,
  );
  const [editEmail, setEditEmail] = useState(perfil.email);
  const [editTelefono, setEditTelefono] = useState(perfil.telefono);
  const [editDireccion, setEditDireccion] = useState(perfil.direccion);
  const [editDescripcion, setEditDescripcion] = useState(perfil.descripcion);

  // Productos de ejemplo
  const [productos, setProductos] = useState<Producto[]>([
    {
      id: "1",
      nombre: "Kit de Seguridad Personal",
      precio: 899,
      stock: 15,
      vendidos: 45,
      imagen: "🛡️",
      estado: "activo",
    },
    {
      id: "2",
      nombre: "Alarma Personal con GPS",
      precio: 549,
      stock: 8,
      vendidos: 32,
      imagen: "🚨",
      estado: "activo",
    },
    {
      id: "3",
      nombre: "Chaleco Anti-pánico",
      precio: 1299,
      stock: 0,
      vendidos: 12,
      imagen: "🦺",
      estado: "agotado",
    },
    {
      id: "4",
      nombre: "Curso de Autodefensa",
      precio: 399,
      stock: 50,
      vendidos: 78,
      imagen: "🥋",
      estado: "activo",
    },
    {
      id: "5",
      nombre: "Spray de Pimienta",
      precio: 299,
      stock: 3,
      vendidos: 156,
      imagen: "🌶️",
      estado: "activo",
    },
    {
      id: "6",
      nombre: "Pulsera de Seguridad",
      precio: 449,
      stock: 0,
      vendidos: 23,
      imagen: "📿",
      estado: "pausado",
    },
  ]);

  // Reseñas de ejemplo
  const [resenas, setResenas] = useState<Resena[]>([
    {
      id: "1",
      usuario: "María G.",
      avatar: "👤",
      calificacion: 5,
      comentario:
        "Excelente producto, llegó antes de lo esperado. Muy buena calidad.",
      fecha: "hace 2 días",
    },
    {
      id: "2",
      usuario: "Laura R.",
      avatar: "👤",
      calificacion: 4,
      comentario:
        "Buen servicio, el kit de seguridad es justo lo que necesitaba.",
      fecha: "hace 5 días",
    },
    {
      id: "3",
      usuario: "Carmen L.",
      avatar: "👤",
      calificacion: 5,
      comentario:
        "La vendedora fue muy atenta y respondió todas mis dudas. Recomendada.",
      fecha: "hace 1 semana",
    },
    {
      id: "4",
      usuario: "Sofia M.",
      avatar: "👤",
      calificacion: 5,
      comentario: "Productos de calidad y envío rápido. Volveré a comprar.",
      fecha: "hace 2 semanas",
    },
  ]);

  // Ventas recientes
  const [ventasRecientes, setVentasRecientes] = useState([
    {
      id: "1",
      producto: "Kit de Seguridad Personal",
      cantidad: 2,
      total: 1798,
      fecha: "hoy",
      estado: "entregado",
    },
    {
      id: "2",
      producto: "Alarma Personal con GPS",
      cantidad: 1,
      total: 549,
      fecha: "ayer",
      estado: "enviado",
    },
    {
      id: "3",
      producto: "Curso de Autodefensa",
      cantidad: 3,
      total: 1197,
      fecha: "ayer",
      estado: "pagado",
    },
    {
      id: "4",
      producto: "Spray de Pimienta",
      cantidad: 5,
      total: 1495,
      fecha: "hace 3 días",
      estado: "entregado",
    },
  ]);

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const headerScale = useRef(new Animated.Value(0.9)).current;
  const statsAnim = useRef(new Animated.Value(0)).current;
  const tabIndicatorAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    cargarPerfil();
  }, []);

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

  // Animación del indicador de tabs
  useEffect(() => {
    let toValue = 0;
    if (selectedTab === "ventas") toValue = 1;
    if (selectedTab === "resenas") toValue = 2;

    Animated.spring(tabIndicatorAnim, {
      toValue,
      friction: 6,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }, [selectedTab]);

  const guardarCambios = async () => {
    try {
      const id = await AsyncStorage.getItem("usuario_id");

      const perfilActualizado = {
        nombreNegocio: editNombreNegocio,
        nombreVendedora: editNombreVendedora,
        email: editEmail,
        telefono: editTelefono,
        direccion: editDireccion,
        descripcion: editDescripcion,
      };

      console.log("Datos enviados:", perfilActualizado);

      const response = await fetch(`${BASE_URL}/perfil/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(perfilActualizado),
      });

      const data = await response.json();

      console.log("Respuesta servidor:", data);

      if (response.ok) {
        // actualizar estado del perfil
        setPerfil({
          ...perfil,
          ...perfilActualizado,
        });

        setEditMode(false);

        Alert.alert("Éxito", "Perfil actualizado correctamente");
      } else {
        Alert.alert("Error", data.mensaje);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo guardar");
    }
  };

  const cancelarEdicion = () => {
    setEditNombreNegocio(perfil.nombreNegocio);
    setEditNombreVendedora(perfil.nombreVendedora);
    setEditEmail(perfil.email);
    setEditTelefono(perfil.telefono);
    setEditDireccion(perfil.direccion);
    setEditDescripcion(perfil.descripcion);
    setEditMode(false);
  };

  const cerrarSesion = () => {
    Alert.alert("Cerrar sesión", "¿Deseas cerrar tu sesión?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar sesión",
        onPress: async () => {
          try {
            await AsyncStorage.removeItem("usuario_id");

            setMenuVisible(false);

            router.replace("/tabs/index");
          } catch (error) {
            console.log("Error al cerrar sesión:", error);
          }
        },
      },
    ]);
  };

  const cargarPerfil = async () => {
    try {
      const id = await AsyncStorage.getItem("usuario_id");
      console.log("ID USUARIO:", id);

      const response = await fetch(`${BASE_URL}/perfil/${id}`);
      const data = await response.json();

      console.log("DATOS PERFIL:", data);

      setPerfil({
        nombreNegocio: data.nombre_negocio,
        nombreVendedora: data.nombre,
        email: data.email,
        telefono: data.telefono,
        direccion: data.direccion_negocio,
        descripcion: data.descripcion_negocio,
        fechaRegistro: data.fecha_registro,
        nivelVendedora: "Premium",
        calificacion: 4.8,
        totalVentas: 0,
        totalProductos: 0,
        seguidores: 0,
      });

      setEditNombreNegocio(data.nombre_negocio);
      setEditNombreVendedora(data.nombre);
      setEditEmail(data.email);
      setEditTelefono(data.telefono);
      setEditDireccion(data.direccion_negocio);
      setEditDescripcion(data.descripcion_negocio);
    } catch (error) {
      console.log("ERROR AL CARGAR PERFIL:", error);
    }
  };
  const irANuevoProducto = () => {
    router.push("/productos/nuevo");
  };

  const irAEditarProducto = (productoId: string) => {
    router.push(`/productos/editar/${productoId}`);
  };

  const cambiarEstadoProducto = (
    productoId: string,
    nuevoEstado: "activo" | "pausado",
  ) => {
    setProductos(
      productos.map((p) =>
        p.id === productoId ? { ...p, estado: nuevoEstado } : p,
      ),
    );
  };

  const verDetalleVenta = (ventaId: string) => {
    router.push(`/ventas/${ventaId}`);
  };

  const verTodasVentas = () => {
    router.push("/ventas");
  };

  const verTodosProductos = () => {
    router.push("/productos");
  };

  const verTodasResenas = () => {
    router.push("/resenas");
  };

  // Posición del indicador de tabs
  const tabIndicatorPosition = tabIndicatorAnim.interpolate({
    inputRange: [0, 1, 2],
    outputRange: [0, width / 3, (width / 3) * 2],
  });

  const renderProducto = ({ item }: { item: Producto }) => (
    <TouchableOpacity
      style={styles.productoCard}
      onPress={() => irAEditarProducto(item.id)}
    >
      <View style={styles.productoHeader}>
        <Text style={styles.productoImagen}>{item.imagen}</Text>
        <View
          style={[
            styles.estadoBadge,
            item.estado === "activo"
              ? styles.estadoActivo
              : item.estado === "agotado"
                ? styles.estadoAgotado
                : styles.estadoPausado,
          ]}
        >
          <Text style={styles.estadoTexto}>
            {item.estado === "activo"
              ? "Activo"
              : item.estado === "agotado"
                ? "Agotado"
                : "Pausado"}
          </Text>
        </View>
      </View>

      <Text style={styles.productoNombre}>{item.nombre}</Text>

      <View style={styles.productoDetalles}>
        <Text style={styles.productoPrecio}>${item.precio}</Text>
        <Text style={styles.productoStock}>Stock: {item.stock}</Text>
      </View>

      <View style={styles.productoFooter}>
        <Text style={styles.productoVendidos}>Vendidos: {item.vendidos}</Text>
        {item.estado !== "agotado" && (
          <TouchableOpacity
            style={styles.productoAccion}
            onPress={() =>
              cambiarEstadoProducto(
                item.id,
                item.estado === "activo" ? "pausado" : "activo",
              )
            }
          >
            <Text style={styles.productoAccionTexto}>
              {item.estado === "activo" ? "⏸️ Pausar" : "▶️ Activar"}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderVenta = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.ventaCard}
      onPress={() => verDetalleVenta(item.id)}
    >
      <View style={styles.ventaHeader}>
        <Text style={styles.ventaProducto}>{item.producto}</Text>
        <View
          style={[
            styles.estadoVentaBadge,
            item.estado === "entregado"
              ? styles.estadoEntregado
              : item.estado === "enviado"
                ? styles.estadoEnviado
                : styles.estadoPagado,
          ]}
        >
          <Text style={styles.estadoVentaTexto}>{item.estado}</Text>
        </View>
      </View>

      <View style={styles.ventaDetalles}>
        <Text style={styles.ventaCantidad}>Cantidad: {item.cantidad}</Text>
        <Text style={styles.ventaTotal}>Total: ${item.total}</Text>
      </View>

      <Text style={styles.ventaFecha}>{item.fecha}</Text>
    </TouchableOpacity>
  );

  const renderResena = ({ item }: { item: Resena }) => (
    <View style={styles.resenaCard}>
      <View style={styles.resenaHeader}>
        <View style={styles.resenaUsuario}>
          <Text style={styles.resenaAvatar}>{item.avatar}</Text>
          <Text style={styles.resenaNombre}>{item.usuario}</Text>
        </View>
        <View style={styles.resenaCalificacion}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Text
              key={star}
              style={[
                styles.star,
                star <= item.calificacion && styles.starActiva,
              ]}
            >
              ★
            </Text>
          ))}
        </View>
      </View>

      <Text style={styles.resenaComentario}>{item.comentario}</Text>
      <Text style={styles.resenaFecha}>{item.fecha}</Text>
    </View>
  );

  const formatearFecha = (fecha: string) => {
    if (!fecha) return "";

    const opciones = { year: "numeric", month: "long", day: "numeric" };
    return new Date(fecha).toLocaleDateString("es-MX", opciones);
  };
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
                router.push("/perfil/vendedora");
              }}
            >
              <Text style={styles.modalItemText}>👤 Mi Perfil</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuVisible(false);
                router.push("/productos");
              }}
            >
              <Text style={styles.modalItemText}>📦 Mis Productos</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuVisible(false);
                router.push("/ventas");
              }}
            >
              <Text style={styles.modalItemText}>💰 Mis Ventas</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalItem}
              onPress={() => {
                setMenuVisible(false);
                router.push("/estadisticas");
              }}
            >
              <Text style={styles.modalItemText}>📊 Estadísticas</Text>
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
              <Text style={styles.modalCerrarSesionText}>🚪 Cerrar sesión</Text>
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
              <Text style={styles.avatarText}>💼</Text>
            </View>
            <TouchableOpacity style={styles.cameraButton}>
              <Text style={styles.cameraIcon}>📷</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.nombreNegocio}>{perfil.nombreNegocio}</Text>
          <Text style={styles.nombreVendedora}>{perfil.nombreVendedora}</Text>

          <View style={styles.badgesContainer}>
            <View style={styles.badgePremium}>
              <Text style={styles.badgePremiumText}>
                ⭐ {perfil.nivelVendedora}
              </Text>
            </View>
            <View style={styles.badgeCalificacion}>
              <Text style={styles.badgeCalificacionText}>
                ★ {perfil.calificacion}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setEditMode(true)}
          >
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
            <Text style={styles.statNumber}>{perfil.totalVentas}</Text>
            <Text style={styles.statLabel}>Ventas Totales</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{perfil.totalProductos}</Text>
            <Text style={styles.statLabel}>Productos</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{perfil.seguidores}</Text>
            <Text style={styles.statLabel}>Seguidoras</Text>
          </View>
        </Animated.View>

        {/* Información del Negocio */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Información del Negocio</Text>

          {!editMode ? (
            // Modo Vista
            <View style={styles.card}>
              <Text style={styles.cardTitle}>📋 Información del Negocio</Text>

              <Text>📧 Email: {perfil.email}</Text>

              <Text>📱 Teléfono: {perfil.telefono}</Text>

              <Text>📍 Dirección: {perfil.direccion}</Text>
              <Text>📝 Descripción: {perfil.descripcion}</Text>
              <Text>
                📅 Vendedora desde: {formatearFecha(perfil.fechaRegistro)}
              </Text>
            </View>
          ) : (
            // Modo Edición
            <View style={styles.editContainer}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nombre del Negocio</Text>
                <TextInput
                  style={styles.input}
                  value={editNombreNegocio}
                  onChangeText={setEditNombreNegocio}
                  placeholder="Nombre de tu negocio"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Tu Nombre</Text>
                <TextInput
                  style={styles.input}
                  value={editNombreVendedora}
                  onChangeText={setEditNombreVendedora}
                  placeholder="Tu nombre completo"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Correo Electrónico</Text>
                <TextInput
                  style={styles.input}
                  value={editEmail}
                  onChangeText={setEditEmail}
                  placeholder="negocio@email.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Teléfono de Contacto</Text>
                <TextInput
                  style={styles.input}
                  value={editTelefono}
                  onChangeText={setEditTelefono}
                  placeholder="+52 555 987 6543"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Dirección</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={editDireccion}
                  onChangeText={setEditDireccion}
                  placeholder="Dirección del negocio"
                  multiline
                  numberOfLines={2}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Descripción del Negocio</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={editDescripcion}
                  onChangeText={setEditDescripcion}
                  placeholder="Describe tu negocio y productos..."
                  multiline
                  numberOfLines={4}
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

        {/* Configuración de la Tienda */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Configuración de la Tienda</Text>

          <View style={styles.configItem}>
            <View style={styles.configInfo}>
              <Text style={styles.configIcon}>🔔</Text>
              <Text style={styles.configText}>Notificaciones de ventas</Text>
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
              <Text style={styles.configIcon}>🏖️</Text>
              <Text style={styles.configText}>Modo Vacaciones</Text>
            </View>
            <Switch
              value={modoVacaciones}
              onValueChange={setModoVacaciones}
              trackColor={{ false: colores.grisClaro, true: colores.morado }}
              thumbColor={colores.blanco}
            />
          </View>

          <View style={styles.configItem}>
            <View style={styles.configInfo}>
              <Text style={styles.configIcon}>💳</Text>
              <Text style={styles.configText}>Aceptar pagos en línea</Text>
            </View>
            <Switch
              value={aceptarPagos}
              onValueChange={setAceptarPagos}
              trackColor={{ false: colores.grisClaro, true: colores.morado }}
              thumbColor={colores.blanco}
            />
          </View>

          <TouchableOpacity style={styles.configButton}>
            <Text style={styles.configButtonText}>
              ⚙️ Configuración de envíos
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.configButton}>
            <Text style={styles.configButtonText}>
              💰 Configuración de pagos
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tabs de Productos/Ventas/Reseñas */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={styles.tab}
            onPress={() => setSelectedTab("productos")}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === "productos" && styles.tabTextActive,
              ]}
            >
              📦 Productos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tab}
            onPress={() => setSelectedTab("ventas")}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === "ventas" && styles.tabTextActive,
              ]}
            >
              💰 Ventas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.tab}
            onPress={() => setSelectedTab("resenas")}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === "resenas" && styles.tabTextActive,
              ]}
            >
              ⭐ Reseñas
            </Text>
          </TouchableOpacity>

          <Animated.View
            style={[
              styles.tabIndicator,
              {
                transform: [{ translateX: tabIndicatorPosition }],
                backgroundColor: colores.morado,
              },
            ]}
          />
        </View>

        {/* Contenido según tab seleccionado */}
        <View style={styles.tabContent}>
          {selectedTab === "productos" && (
            <>
              <View style={styles.tabHeader}>
                <Text style={styles.tabTitle}>
                  Mis Productos ({perfil.totalProductos})
                </Text>
                <TouchableOpacity
                  style={styles.nuevoProductoButton}
                  onPress={irANuevoProducto}
                >
                  <Text style={styles.nuevoProductoText}>+ Nuevo</Text>
                </TouchableOpacity>
              </View>

              <FlatList
                data={productos}
                renderItem={renderProducto}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                numColumns={2}
                columnWrapperStyle={styles.productosGrid}
              />

              <TouchableOpacity
                style={styles.verTodosButton}
                onPress={verTodosProductos}
              >
                <Text style={styles.verTodosText}>
                  Ver todos los productos →
                </Text>
              </TouchableOpacity>
            </>
          )}

          {selectedTab === "ventas" && (
            <>
              <View style={styles.tabHeader}>
                <Text style={styles.tabTitle}>Ventas Recientes</Text>
                <Text style={styles.tabSubtitle}>
                  Total: ${ventasRecientes.reduce((sum, v) => sum + v.total, 0)}
                </Text>
              </View>

              {ventasRecientes.map((venta) => renderVenta({ item: venta }))}

              <TouchableOpacity
                style={styles.verTodosButton}
                onPress={verTodasVentas}
              >
                <Text style={styles.verTodosText}>Ver todas las ventas →</Text>
              </TouchableOpacity>
            </>
          )}

          {selectedTab === "resenas" && (
            <>
              <View style={styles.tabHeader}>
                <Text style={styles.tabTitle}>Reseñas ({resenas.length})</Text>
                <View style={styles.calificacionPromedio}>
                  <Text style={styles.calificacionNumero}>
                    {perfil.calificacion}
                  </Text>
                  <Text style={styles.calificacionEstrella}>★</Text>
                </View>
              </View>

              {resenas.map((resena) => renderResena({ item: resena }))}

              <TouchableOpacity
                style={styles.verTodosButton}
                onPress={verTodasResenas}
              >
                <Text style={styles.verTodosText}>Ver todas las reseñas →</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Botón Cerrar Sesión */}
        <TouchableOpacity
          style={[styles.modalItem, styles.modalCerrarSesion]}
          onPress={() => {
            setMenuVisible(false);
            cerrarSesion();
          }}
        >
          <Text style={styles.modalCerrarSesionText}>🚪 Cerrar Sesión</Text>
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
  nombreNegocio: {
    fontSize: 24,
    fontWeight: "800",
    color: colores.moradoOscuro,
    marginBottom: 5,
    textAlign: "center",
  },
  nombreVendedora: {
    fontSize: 16,
    color: colores.gris,
    marginBottom: 10,
  },
  badgesContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 15,
  },
  badgePremium: {
    backgroundColor: colores.morado,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 15,
  },
  badgePremiumText: {
    color: colores.blanco,
    fontSize: 12,
    fontWeight: "600",
  },
  badgeCalificacion: {
    backgroundColor: colores.rosa,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 15,
    flexDirection: "row",
    alignItems: "center",
  },
  badgeCalificacionText: {
    color: colores.blanco,
    fontSize: 12,
    fontWeight: "600",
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
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colores.moradoOscuro,
    marginBottom: 15,
  },
  infoContainer: {
    gap: 12,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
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
  infoValueDesc: {
    fontSize: 14,
    color: colores.moradoOscuro,
    fontWeight: "500",
    flex: 1,
    lineHeight: 20,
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
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  editButtons: {
    flexDirection: "row",
    gap: 10,
    marginTop: 10,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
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
  configItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colores.rosaClaro,
  },
  configInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  configIcon: {
    fontSize: 18,
  },
  configText: {
    fontSize: 14,
    color: colores.moradoOscuro,
  },
  configButton: {
    backgroundColor: colores.rosaClaro,
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    alignItems: "center",
  },
  configButtonText: {
    fontSize: 14,
    color: colores.moradoOscuro,
    fontWeight: "600",
  },
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: colores.blanco,
    marginHorizontal: 20,
    marginBottom: 0,
    borderRadius: 15,
    padding: 5,
    position: "relative",
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  tabText: {
    fontSize: 14,
    color: colores.gris,
    fontWeight: "500",
  },
  tabTextActive: {
    color: colores.morado,
    fontWeight: "600",
  },
  tabIndicator: {
    position: "absolute",
    bottom: 5,
    height: 3,
    width: width / 3 - 20,
    borderRadius: 3,
    backgroundColor: colores.morado,
  },
  tabContent: {
    backgroundColor: colores.blanco,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    borderTopWidth: 1,
    borderTopColor: colores.rosaClaro,
  },
  tabHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  tabTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colores.moradoOscuro,
  },
  tabSubtitle: {
    fontSize: 14,
    color: colores.morado,
    fontWeight: "600",
  },
  nuevoProductoButton: {
    backgroundColor: colores.morado,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
  },
  nuevoProductoText: {
    color: colores.blanco,
    fontSize: 12,
    fontWeight: "600",
  },
  productosGrid: {
    justifyContent: "space-between",
    marginBottom: 10,
  },
  productoCard: {
    width: (width - 80) / 2,
    backgroundColor: colores.rosaClaro,
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
  },
  productoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  productoImagen: {
    fontSize: 30,
  },
  estadoBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  estadoActivo: {
    backgroundColor: colores.verde,
  },
  estadoAgotado: {
    backgroundColor: colores.rojo,
  },
  estadoPausado: {
    backgroundColor: colores.naranja,
  },
  estadoTexto: {
    color: colores.blanco,
    fontSize: 10,
    fontWeight: "600",
  },
  productoNombre: {
    fontSize: 14,
    fontWeight: "600",
    color: colores.moradoOscuro,
    marginBottom: 8,
    height: 40,
  },
  productoDetalles: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  productoPrecio: {
    fontSize: 16,
    fontWeight: "700",
    color: colores.morado,
  },
  productoStock: {
    fontSize: 12,
    color: colores.gris,
  },
  productoFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  productoVendidos: {
    fontSize: 11,
    color: colores.gris,
  },
  productoAccion: {
    backgroundColor: colores.morado,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  productoAccionTexto: {
    color: colores.blanco,
    fontSize: 10,
    fontWeight: "600",
  },
  verTodosButton: {
    alignItems: "center",
    paddingVertical: 15,
    marginTop: 5,
  },
  verTodosText: {
    color: colores.morado,
    fontSize: 14,
    fontWeight: "600",
  },
  ventaCard: {
    backgroundColor: colores.rosaClaro,
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
  },
  ventaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  ventaProducto: {
    fontSize: 14,
    fontWeight: "600",
    color: colores.moradoOscuro,
    flex: 1,
  },
  estadoVentaBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  estadoEntregado: {
    backgroundColor: colores.verde,
  },
  estadoEnviado: {
    backgroundColor: colores.azul,
  },
  estadoPagado: {
    backgroundColor: colores.naranja,
  },
  estadoVentaTexto: {
    color: colores.blanco,
    fontSize: 11,
    fontWeight: "600",
  },
  ventaDetalles: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  ventaCantidad: {
    fontSize: 12,
    color: colores.gris,
  },
  ventaTotal: {
    fontSize: 14,
    fontWeight: "700",
    color: colores.morado,
  },
  ventaFecha: {
    fontSize: 11,
    color: colores.gris,
    textAlign: "right",
  },
  resenaCard: {
    backgroundColor: colores.rosaClaro,
    padding: 15,
    borderRadius: 15,
    marginBottom: 10,
  },
  resenaHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  resenaUsuario: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  resenaAvatar: {
    fontSize: 24,
  },
  resenaNombre: {
    fontSize: 14,
    fontWeight: "600",
    color: colores.moradoOscuro,
  },
  resenaCalificacion: {
    flexDirection: "row",
    gap: 2,
  },
  star: {
    fontSize: 14,
    color: colores.grisClaro,
  },
  starActiva: {
    color: colores.amarillo,
  },
  resenaComentario: {
    fontSize: 13,
    color: colores.moradoOscuro,
    lineHeight: 18,
    marginBottom: 8,
  },
  resenaFecha: {
    fontSize: 11,
    color: colores.gris,
    textAlign: "right",
  },
  calificacionPromedio: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  calificacionNumero: {
    fontSize: 16,
    fontWeight: "700",
    color: colores.morado,
  },
  calificacionEstrella: {
    fontSize: 16,
    color: colores.amarillo,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    backgroundColor: colores.rosaClaro,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colores.rosa,
  },
  logoutIcon: {
    fontSize: 18,
    color: colores.moradoOscuro,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: "600",
    color: colores.moradoOscuro,
  },
  bottomSpace: {
    height: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    marginVertical: 15,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#333",
  },

  item: {
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingBottom: 8,
  },

  label: {
    fontSize: 13,
    color: "#888",
  },

  value: {
    fontSize: 15,
    fontWeight: "500",
    color: "#222",
  },
});
