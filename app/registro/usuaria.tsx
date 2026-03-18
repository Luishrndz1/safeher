import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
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
export default function RegistroUsuariaScreen() {
  const [pasoActual, setPasoActual] = useState(1);
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmPassword, setMostrarConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    nombre: "",
    apellidoPaterno: "",
    apellidoMaterno: "",
    email: "",
    telefono: "",
    password: "",
    confirmPassword: "",
    aceptaTerminos: false,
  });

  const [errores, setErrores] = useState({});

  const handleChange = (campo: string, valor: any) => {
    setFormData({ ...formData, [campo]: valor });
    if (errores[campo]) {
      setErrores({ ...errores, [campo]: "" });
    }
  };

  const validarPaso = () => {
    const nuevosErrores: any = {};

    if (pasoActual === 1) {
      if (!formData.nombre.trim())
        nuevosErrores.nombre = "El nombre es obligatorio";
      if (!formData.apellidoPaterno.trim())
        nuevosErrores.apellidoPaterno = "El apellido paterno es obligatorio";
      if (!formData.apellidoMaterno.trim())
        nuevosErrores.apellidoMaterno = "El apellido materno es obligatorio";
    } else if (pasoActual === 2) {
      if (!formData.email.trim()) {
        nuevosErrores.email = "El email es obligatorio";
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        nuevosErrores.email = "Email no válido";
      }
      if (!formData.telefono.trim()) {
        nuevosErrores.telefono = "El teléfono es obligatorio";
      } else if (!/^\d{10}$/.test(formData.telefono)) {
        nuevosErrores.telefono = "Debe tener 10 dígitos";
      }
    } else if (pasoActual === 3) {
      if (!formData.password) {
        nuevosErrores.password = "La contraseña es obligatoria";
      } else if (formData.password.length < 6) {
        nuevosErrores.password = "Mínimo 6 caracteres";
      }
      if (formData.password !== formData.confirmPassword) {
        nuevosErrores.confirmPassword = "Las contraseñas no coinciden";
      }
      if (!formData.aceptaTerminos) {
        nuevosErrores.aceptaTerminos = "Debes aceptar los términos";
      }
    }

    setErrores(nuevosErrores);
    return Object.keys(nuevosErrores).length === 0;
  };

  const handleSiguiente = () => {
    if (validarPaso()) {
      setPasoActual(pasoActual + 1);
    }
  };

  const handleAnterior = () => {
    setPasoActual(pasoActual - 1);
  };

  const handleSubmit = async () => {
    if (!validarPaso()) return;

    try {
      const response = await fetch(`${BASE_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: formData.nombre,
          apellidoPaterno: formData.apellidoPaterno,
          apellidoMaterno: formData.apellidoMaterno,
          email: formData.email,
          telefono: formData.telefono,
          password: formData.password,
        }),
      });
      console.log('here');
      console.log(response);
      const data = await response.json();

      if (response.ok) {
        Alert.alert("¡Registro exitoso!", data.message, [
          {
            text: "OK",
            onPress: () => router.replace("/login"),
          },
        ]);
      } else {
        Alert.alert("Error", data.error || "No se pudo registrar");
      }
    } catch (error) {
      Alert.alert("Error", "No se pudo conectar con el servidor");
      console.log(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={colores.rosaClaro} barStyle="dark-content" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>

            <Text style={styles.titulo}>
              Safe<Text style={styles.tituloRosa}>HER</Text>
            </Text>
            <Text style={styles.subtitulo}>Únete a nuestra comunidad</Text>

            {/* Barra de progreso */}
            <View style={styles.progreso}>
              {[1, 2, 3].map((num) => (
                <View key={num} style={styles.progresoItem}>
                  <View
                    style={[
                      styles.pasoNumero,
                      pasoActual >= num && styles.pasoActivo,
                    ]}
                  >
                    <Text
                      style={[
                        styles.pasoNumeroTexto,
                        pasoActual >= num && styles.pasoNumeroTextoActivo,
                      ]}
                    >
                      {num}
                    </Text>
                  </View>
                  {num < 3 && (
                    <View
                      style={[
                        styles.pasoLinea,
                        pasoActual > num && styles.pasoLineaActiva,
                      ]}
                    />
                  )}
                </View>
              ))}
            </View>
          </View>

          <View style={styles.formContainer}>
            {pasoActual === 1 && (
              <View>
                <Text style={styles.pasoTitulo}>Datos personales</Text>

                <View style={styles.campo}>
                  <Text style={styles.label}>👤 Nombre</Text>
                  <TextInput
                    style={[styles.input, errores.nombre && styles.inputError]}
                    value={formData.nombre}
                    onChangeText={(text) => handleChange("nombre", text)}
                    placeholder="Tu nombre"
                  />
                  {errores.nombre && (
                    <Text style={styles.errorTexto}>{errores.nombre}</Text>
                  )}
                </View>

                <View style={styles.campo}>
                  <Text style={styles.label}>👥 Apellido paterno</Text>
                  <TextInput
                    style={[
                      styles.input,
                      errores.apellidoPaterno && styles.inputError,
                    ]}
                    value={formData.apellidoPaterno}
                    onChangeText={(text) =>
                      handleChange("apellidoPaterno", text)
                    }
                    placeholder="Apellido paterno"
                  />
                  {errores.apellidoPaterno && (
                    <Text style={styles.errorTexto}>
                      {errores.apellidoPaterno}
                    </Text>
                  )}
                </View>

                <View style={styles.campo}>
                  <Text style={styles.label}>👥 Apellido materno</Text>
                  <TextInput
                    style={[
                      styles.input,
                      errores.apellidoMaterno && styles.inputError,
                    ]}
                    value={formData.apellidoMaterno}
                    onChangeText={(text) =>
                      handleChange("apellidoMaterno", text)
                    }
                    placeholder="Apellido materno"
                  />
                  {errores.apellidoMaterno && (
                    <Text style={styles.errorTexto}>
                      {errores.apellidoMaterno}
                    </Text>
                  )}
                </View>
              </View>
            )}

            {pasoActual === 2 && (
              <View>
                <Text style={styles.pasoTitulo}>Información de contacto</Text>

                <View style={styles.campo}>
                  <Text style={styles.label}>📧 Correo electrónico</Text>
                  <TextInput
                    style={[styles.input, errores.email && styles.inputError]}
                    value={formData.email}
                    onChangeText={(text) => handleChange("email", text)}
                    placeholder="tucorreo@ejemplo.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  {errores.email && (
                    <Text style={styles.errorTexto}>{errores.email}</Text>
                  )}
                </View>

                <View style={styles.campo}>
                  <Text style={styles.label}>📱 Teléfono (10 dígitos)</Text>
                  <TextInput
                    style={[
                      styles.input,
                      errores.telefono && styles.inputError,
                    ]}
                    value={formData.telefono}
                    onChangeText={(text) => handleChange("telefono", text)}
                    placeholder="5512345678"
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                  {errores.telefono && (
                    <Text style={styles.errorTexto}>{errores.telefono}</Text>
                  )}
                </View>
              </View>
            )}

            {pasoActual === 3 && (
              <View>
                <Text style={styles.pasoTitulo}>Configura tu cuenta</Text>

                <View style={styles.campo}>
                  <Text style={styles.label}>🔒 Contraseña</Text>
                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={[
                        styles.input,
                        styles.passwordInput,
                        errores.password && styles.inputError,
                      ]}
                      value={formData.password}
                      onChangeText={(text) => handleChange("password", text)}
                      placeholder="Mínimo 6 caracteres"
                      secureTextEntry={!mostrarPassword}
                    />
                    <TouchableOpacity
                      style={styles.verPassword}
                      onPress={() => setMostrarPassword(!mostrarPassword)}
                    >
                      <Text style={styles.verPasswordTexto}>
                        {mostrarPassword ? "👁️" : "👁️‍🗨️"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {errores.password && (
                    <Text style={styles.errorTexto}>{errores.password}</Text>
                  )}
                </View>

                <View style={styles.campo}>
                  <Text style={styles.label}>✓ Confirmar contraseña</Text>
                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={[
                        styles.input,
                        styles.passwordInput,
                        errores.confirmPassword && styles.inputError,
                      ]}
                      value={formData.confirmPassword}
                      onChangeText={(text) =>
                        handleChange("confirmPassword", text)
                      }
                      placeholder="Repite tu contraseña"
                      secureTextEntry={!mostrarConfirmPassword}
                    />
                    <TouchableOpacity
                      style={styles.verPassword}
                      onPress={() =>
                        setMostrarConfirmPassword(!mostrarConfirmPassword)
                      }
                    >
                      <Text style={styles.verPasswordTexto}>
                        {mostrarConfirmPassword ? "👁️" : "👁️‍🗨️"}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  {errores.confirmPassword && (
                    <Text style={styles.errorTexto}>
                      {errores.confirmPassword}
                    </Text>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.checkboxContainer}
                  onPress={() =>
                    handleChange("aceptaTerminos", !formData.aceptaTerminos)
                  }
                >
                  <View
                    style={[
                      styles.checkbox,
                      formData.aceptaTerminos && styles.checkboxChecked,
                    ]}
                  >
                    {formData.aceptaTerminos && (
                      <Text style={styles.checkIcon}>✓</Text>
                    )}
                  </View>
                  <Text style={styles.checkboxLabel}>
                    Acepto los términos y condiciones
                  </Text>
                </TouchableOpacity>
                {errores.aceptaTerminos && (
                  <Text style={styles.errorTexto}>
                    {errores.aceptaTerminos}
                  </Text>
                )}
              </View>
            )}

            <View style={styles.botonesContainer}>
              {pasoActual > 1 && (
                <TouchableOpacity
                  style={styles.btnAnterior}
                  onPress={handleAnterior}
                >
                  <Text style={styles.btnAnteriorTexto}>← Anterior</Text>
                </TouchableOpacity>
              )}

              {pasoActual < 3 ? (
                <TouchableOpacity
                  style={styles.btnSiguiente}
                  onPress={handleSiguiente}
                >
                  <Text style={styles.btnSiguienteTexto}>Siguiente →</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.btnRegistrar}
                  onPress={handleSubmit}
                >
                  <Text style={styles.btnRegistrarTexto}>✨ Registrar</Text>
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={styles.linkContainer}
              onPress={() => router.push("/login")}
            >
              <Text style={styles.linkTexto}>
                ← Volver a la página principal
              </Text>
            </TouchableOpacity>
          </View>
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
  flex: {
    flex: 1,
  },
  header: {
    padding: 20,
    backgroundColor: colores.blanco,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: colores.moradoOscuro,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  backButton: {
    marginBottom: 15,
  },
  backButtonText: {
    fontSize: 24,
    color: colores.morado,
  },
  titulo: {
    fontSize: 28,
    fontWeight: "800",
    color: colores.moradoOscuro,
    textAlign: "center",
  },
  tituloRosa: {
    color: colores.morado,
    fontWeight: "400",
  },
  subtitulo: {
    fontSize: 14,
    color: colores.gris,
    textAlign: "center",
    marginTop: 5,
    marginBottom: 20,
  },
  progreso: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  progresoItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  pasoNumero: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colores.grisClaro,
    justifyContent: "center",
    alignItems: "center",
  },
  pasoActivo: {
    backgroundColor: colores.morado,
  },
  pasoNumeroTexto: {
    fontSize: 14,
    fontWeight: "600",
    color: colores.gris,
  },
  pasoNumeroTextoActivo: {
    color: colores.blanco,
  },
  pasoLinea: {
    width: 40,
    height: 2,
    backgroundColor: colores.grisClaro,
    marginHorizontal: 5,
  },
  pasoLineaActiva: {
    backgroundColor: colores.morado,
  },
  formContainer: {
    padding: 20,
  },
  pasoTitulo: {
    fontSize: 22,
    fontWeight: "600",
    color: colores.moradoOscuro,
    marginBottom: 25,
    textAlign: "center",
  },
  campo: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: colores.moradoOscuro,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colores.blanco,
    borderWidth: 1,
    borderColor: colores.rosaClaro,
    borderRadius: 12,
    padding: 15,
    fontSize: 14,
    color: colores.gris,
  },
  inputError: {
    borderColor: colores.error,
  },
  errorTexto: {
    color: colores.error,
    fontSize: 12,
    marginTop: 5,
  },
  passwordContainer: {
    position: "relative",
  },
  passwordInput: {
    paddingRight: 50,
  },
  verPassword: {
    position: "absolute",
    right: 15,
    top: 15,
  },
  verPasswordTexto: {
    fontSize: 20,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colores.morado,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: colores.morado,
  },
  checkIcon: {
    color: colores.blanco,
    fontSize: 16,
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 13,
    color: colores.gris,
  },
  botonesContainer: {
    flexDirection: "row",
    gap: 15,
    marginTop: 30,
  },
  btnAnterior: {
    flex: 1,
    backgroundColor: colores.grisClaro,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  btnAnteriorTexto: {
    color: colores.gris,
    fontWeight: "600",
  },
  btnSiguiente: {
    flex: 1,
    backgroundColor: colores.morado,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  btnSiguienteTexto: {
    color: colores.blanco,
    fontWeight: "600",
  },
  btnRegistrar: {
    flex: 1,
    backgroundColor: colores.rosa,
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  btnRegistrarTexto: {
    color: colores.blanco,
    fontWeight: "600",
    fontSize: 16,
  },
  linkContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  linkTexto: {
    color: colores.moradoClaro,
    fontSize: 14,
  },
});
