import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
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

export default function LoginScreen() {
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"usuaria" | "vendedora">(
    "usuaria",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const esloganOpacity = useRef(new Animated.Value(0)).current;
  const esloganTranslate = useRef(new Animated.Value(20)).current;
  const formAnim = useRef(new Animated.Value(0)).current;
  const roleIndicatorAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Animación de entrada principal
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      // Animación del logo
      Animated.sequence([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 5,
          tension: 40,
          useNativeDriver: true,
        }),
      ]),
      // Animación del eslogan
      Animated.timing(esloganOpacity, {
        toValue: 1,
        duration: 800,
        delay: 400,
        useNativeDriver: true,
      }),
      Animated.timing(esloganTranslate, {
        toValue: 0,
        duration: 800,
        delay: 400,
        useNativeDriver: true,
      }),
      // Animación del formulario
      Animated.timing(formAnim, {
        toValue: 1,
        duration: 1000,
        delay: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Actualizar animación del indicador cuando cambia el rol
  useEffect(() => {
    Animated.spring(roleIndicatorAnim, {
      toValue: selectedRole === "usuaria" ? 0 : 1,
      friction: 6,
      tension: 40,
      useNativeDriver: true,
    }).start();
  }, [selectedRole]);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = "El correo electrónico es requerido";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Correo electrónico inválido";
    }

    if (!password) {
      newErrors.password = "La contraseña es requerida";
    } else if (password.length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      console.log("DATA COMPLETA:", data);

      await AsyncStorage.setItem("usuario_id", data.usuario.id.toString());
      console.log("ID GUARDADO:", data.usuario.id);

      if (data.usuario.rol === "vendedora") {
        router.replace("/perfil/vendedora");
      }

      // 🔥 Guardar token
      await AsyncStorage.setItem("usuarioToken", data.token);

      // 🔥 Guardar ID
      await AsyncStorage.setItem("usuario_id", data.usuario.id.toString());

      const rol = data.usuario?.rol?.toLowerCase();
      console.log("ROL RECIBIDO:", rol);

      if (rol === "vendedora") {
        alert("Bienvenida Vendedora 💼");
        router.replace("/perfil/vendedora");
      } else if (rol === "usuaria") {
        alert("Bienvenida Usuaria 👤");
        router.replace("/perfil/usuaria");
      } else {
        alert("Rol no reconocido");
      }
    } catch (error) {
      alert("No se pudo conectar al servidor");
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    alert("Funcionalidad de recuperación de contraseña próximamente");
  };

  const handleRegister = () => {
    router.push("/registro");
  };

  // Posición del indicador basada en el rol seleccionado
  const indicatorPosition = roleIndicatorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, width / 2 - 40], // Ajusta según el diseño
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={colores.rosaClaro} barStyle="dark-content" />

      {/* Navbar con logo */}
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
            <Animated.View
              style={[
                styles.logoImageContainer,
                {
                  opacity: logoOpacity,
                  transform: [{ scale: logoScale }],
                },
              ]}
            >
              <Image
                source={logoImage}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </Animated.View>
          </View>

          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => setMenuVisible(true)}
          >
            <Animated.Text
              style={[styles.menuIcon, { transform: [{ scale: scaleAnim }] }]}
            >
              ☰
            </Animated.Text>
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
          <Animated.View
            style={[
              styles.modalContent,
              {
                transform: [
                  {
                    translateY: slideAnim.interpolate({
                      inputRange: [0, 50],
                      outputRange: [0, 50],
                    }),
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setMenuVisible(false)}
            >
              <Text style={styles.modalCloseText}>✕</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modalItem}>
              <Text style={styles.modalItemText}>Inicio</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalItem}>
              <Text style={styles.modalItemText}>Características</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalItem}>
              <Text style={styles.modalItemText}>Contacto</Text>
            </TouchableOpacity>

            <View style={styles.modalBotones}>
              <TouchableOpacity
                style={styles.modalBtnUsuaria}
                onPress={() => {
                  setMenuVisible(false);
                  router.push("/registro/usuaria");
                }}
              >
                <Text style={styles.modalBtnTexto}>👤 Registro Usuaria</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalBtnVendedora}
                onPress={() => {
                  setMenuVisible(false);
                  router.push("/registro/vendedor");
                }}
              >
                <Text style={styles.modalBtnTexto}>💼 Registro Vendedora</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </TouchableOpacity>
      </Modal>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Selector de Rol */}
          <Animated.View
            style={[
              styles.roleSelector,
              {
                opacity: formAnim,
                transform: [
                  {
                    translateY: formAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.roleTitle}>Iniciar sesión como</Text>

            <View style={styles.roleButtons}>
              <TouchableOpacity
                style={[
                  styles.roleButton,
                  selectedRole === "usuaria" && styles.roleButtonActive,
                ]}
                onPress={() => setSelectedRole("usuaria")}
              >
                <Text style={styles.roleIcon}>👤</Text>
                <Text
                  style={[
                    styles.roleButtonText,
                    selectedRole === "usuaria" && styles.roleButtonTextActive,
                  ]}
                >
                  Usuaria
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roleButton,
                  selectedRole === "vendedora" && styles.roleButtonActive,
                ]}
                onPress={() => setSelectedRole("vendedora")}
              >
                <Text style={styles.roleIcon}>💼</Text>
                <Text
                  style={[
                    styles.roleButtonText,
                    selectedRole === "vendedora" && styles.roleButtonTextActive,
                  ]}
                >
                  Vendedora
                </Text>
              </TouchableOpacity>
            </View>

            {/* Indicador animado */}
            <Animated.View
              style={[
                styles.roleIndicator,
                {
                  transform: [{ translateX: indicatorPosition }],
                  backgroundColor:
                    selectedRole === "usuaria" ? colores.morado : colores.rosa,
                },
              ]}
            />
          </Animated.View>

          {/* Formulario de Login */}
          <Animated.View
            style={[
              styles.formContainer,
              {
                opacity: formAnim,
                transform: [
                  {
                    translateY: formAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [50, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeText}>
                ¡Bienvenida{selectedRole === "vendedora" ? " Vendedora" : ""}!
              </Text>
              <Text style={styles.welcomeSubtext}>
                {selectedRole === "usuaria"
                  ? "Accede a tu red de seguridad"
                  : "Gestiona tu tienda y productos"}
              </Text>
            </View>

            {/* Campo de Email */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Correo electrónico</Text>
              <View
                style={[styles.inputWrapper, errors.email && styles.inputError]}
              >
                <Text style={styles.inputIcon}>📧</Text>
                <TextInput
                  style={styles.input}
                  placeholder="ejemplo@correo.com"
                  placeholderTextColor={colores.grisClaro}
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (errors.email)
                      setErrors({ ...errors, email: undefined });
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>
              {errors.email && (
                <Text style={styles.errorText}>{errors.email}</Text>
              )}
            </View>

            {/* Campo de Contraseña */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Contraseña</Text>
              <View
                style={[
                  styles.inputWrapper,
                  errors.password && styles.inputError,
                ]}
              >
                <Text style={styles.inputIcon}>🔒</Text>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor={colores.grisClaro}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (errors.password)
                      setErrors({ ...errors, password: undefined });
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                >
                  <Text style={styles.eyeIcon}>
                    {showPassword ? "👁️" : "👁️‍🗨️"}
                  </Text>
                </TouchableOpacity>
              </View>
              {errors.password && (
                <Text style={styles.errorText}>{errors.password}</Text>
              )}
            </View>

            {/* Opciones adicionales */}
            <View style={styles.optionsContainer}>
              <TouchableOpacity
                style={styles.rememberMe}
                onPress={() => setRememberMe(!rememberMe)}
              >
                <View
                  style={[
                    styles.checkbox,
                    rememberMe && styles.checkboxChecked,
                  ]}
                >
                  {rememberMe && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.rememberMeText}>Recordarme</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleForgotPassword}>
                <Text style={styles.forgotPassword}>
                  ¿Olvidaste tu contraseña?
                </Text>
              </TouchableOpacity>
            </View>

            {/* Botón de Iniciar Sesión */}
            <TouchableOpacity
              style={[
                styles.loginButton,
                isLoading && styles.loginButtonDisabled,
                {
                  backgroundColor:
                    selectedRole === "usuaria" ? colores.morado : colores.rosa,
                },
              ]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={colores.blanco} />
              ) : (
                <>
                  <Text style={styles.loginButtonIcon}>🔑</Text>
                  <Text style={styles.loginButtonText}>Iniciar sesión</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Enlace a Registro */}
            <View style={styles.registerContainer}>
              <Text style={styles.registerText}>¿No tienes cuenta? </Text>
              <TouchableOpacity onPress={handleRegister}>
                <Text
                  style={[
                    styles.registerLink,
                    {
                      color:
                        selectedRole === "usuaria"
                          ? colores.morado
                          : colores.rosa,
                    },
                  ]}
                >
                  Regístrate aquí
                </Text>
              </TouchableOpacity>
            </View>

            {/* Separador */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>O continúa con</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Opciones de login social */}
            <View style={styles.socialContainer}>
              <TouchableOpacity style={styles.socialButton}>
                <Text style={styles.socialIcon}>G</Text>
                <Text style={styles.socialText}>Google</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.socialButton}>
                <Text style={styles.socialIcon}>f</Text>
                <Text style={styles.socialText}>Facebook</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Espacio adicional para el scroll */}
          <View style={styles.bottomSpace} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colores.rosaClaro,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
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
  logoImageContainer: {
    marginBottom: 2,
  },
  logoImage: {
    width: 100,
    height: 35,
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
    minHeight: 300,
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
  modalBotones: {
    marginTop: 20,
    gap: 10,
  },
  modalBtnUsuaria: {
    backgroundColor: colores.morado,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  modalBtnVendedora: {
    backgroundColor: colores.rosa,
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  modalBtnTexto: {
    color: colores.blanco,
    fontWeight: "600",
  },
  roleSelector: {
    backgroundColor: colores.blanco,
    margin: 20,
    marginBottom: 10,
    padding: 20,
    borderRadius: 20,
    shadowColor: colores.moradoOscuro,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 5,
  },
  roleTitle: {
    fontSize: 16,
    color: colores.gris,
    marginBottom: 15,
    textAlign: "center",
  },
  roleButtons: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 10,
  },
  roleButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: "transparent",
    gap: 8,
  },
  roleButtonActive: {
    borderColor: colores.morado,
    backgroundColor: colores.lila,
  },
  roleIcon: {
    fontSize: 20,
  },
  roleButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: colores.gris,
  },
  roleButtonTextActive: {
    color: colores.moradoOscuro,
  },
  roleIndicator: {
    height: 3,
    width: width / 2 - 40,
    borderRadius: 3,
    marginTop: 5,
  },
  formContainer: {
    backgroundColor: colores.blanco,
    margin: 20,
    marginTop: 0,
    padding: 25,
    borderRadius: 30,
    shadowColor: colores.moradoOscuro,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 5,
  },
  welcomeContainer: {
    marginBottom: 25,
    alignItems: "center",
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "700",
    color: colores.moradoOscuro,
    marginBottom: 5,
  },
  welcomeSubtext: {
    fontSize: 14,
    color: colores.gris,
    textAlign: "center",
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colores.moradoOscuro,
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colores.rosaClaro,
    borderRadius: 15,
    paddingHorizontal: 15,
    borderWidth: 2,
    borderColor: "transparent",
  },
  inputError: {
    borderColor: "red",
  },
  inputIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: colores.moradoOscuro,
  },
  eyeButton: {
    padding: 10,
  },
  eyeIcon: {
    fontSize: 18,
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5,
  },
  optionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 25,
  },
  rememberMe: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colores.morado,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: colores.morado,
  },
  checkmark: {
    color: colores.blanco,
    fontSize: 12,
  },
  rememberMeText: {
    fontSize: 14,
    color: colores.gris,
  },
  forgotPassword: {
    fontSize: 14,
    color: colores.morado,
    fontWeight: "600",
  },
  loginButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 18,
    borderRadius: 15,
    marginBottom: 20,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonIcon: {
    fontSize: 18,
    color: colores.blanco,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: colores.blanco,
  },
  registerContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
  },
  registerText: {
    fontSize: 14,
    color: colores.gris,
  },
  registerLink: {
    fontSize: 14,
    fontWeight: "700",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 25,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colores.rosaClaro,
  },
  dividerText: {
    marginHorizontal: 10,
    fontSize: 12,
    color: colores.gris,
  },
  socialContainer: {
    flexDirection: "row",
    gap: 15,
  },
  socialButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 15,
    borderRadius: 12,
    backgroundColor: colores.rosaClaro,
    borderWidth: 1,
    borderColor: colores.rosa,
  },
  socialIcon: {
    fontSize: 18,
    fontWeight: "700",
    color: colores.moradoOscuro,
  },
  socialText: {
    fontSize: 14,
    fontWeight: "600",
    color: colores.moradoOscuro,
  },
  bottomSpace: {
    height: 20,
  },
});
