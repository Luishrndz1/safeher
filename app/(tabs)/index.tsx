import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { colores } from "../../constants/colores";

// Importar la imagen del logo
const logoImage = require("../../assets/images/SafeHER.jpeg");

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const esloganOpacity = useRef(new Animated.Value(0)).current;
  const esloganTranslate = useRef(new Animated.Value(20)).current;

  // Animaciones para las tarjetas individuales
  const tarjetaRegistroAnim = useRef(new Animated.Value(0)).current;
  const tarjetaLoginAnim = useRef(new Animated.Value(0)).current;
  const estadisticasAnim = useRef(new Animated.Value(0)).current;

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
      // Animación del eslogan (después del logo)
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
    ]).start();

    // Animación secuencial para las tarjetas
    Animated.stagger(200, [
      Animated.spring(tarjetaRegistroAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(tarjetaLoginAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.spring(estadisticasAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const TarjetaRegistro = ({
    tipo,
    titulo,
    icono,
  }: {
    tipo: "usuaria" | "vendedora";
    titulo: string;
    icono: string;
  }) => {
    const scaleValue = useRef(new Animated.Value(1)).current;
    const glowValue = useRef(new Animated.Value(0)).current;

    const handlePressIn = () => {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 0.95,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(glowValue, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    };

    const handlePressOut = () => {
      Animated.parallel([
        Animated.spring(scaleValue, {
          toValue: 1,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(glowValue, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    };

    const glowOpacity = glowValue.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 0.3],
    });

    return (
      <Animated.View
        style={[
          styles.tarjeta,
          tipo === "vendedora" && styles.tarjetaVendedora,
          {
            transform: [{ scale: scaleValue }],
            opacity:
              tipo === "usuaria" ? tarjetaRegistroAnim : tarjetaLoginAnim,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.glowEffect,
            {
              opacity: glowOpacity,
              backgroundColor:
                tipo === "vendedora" ? colores.blanco : colores.morado,
            },
          ]}
        />

        <View style={styles.tarjetaHeader}>
          <Text style={styles.tarjetaIcono}>{icono}</Text>
          <Text
            style={[
              styles.tarjetaTitulo,
              tipo === "vendedora" && styles.textoBlanco,
            ]}
          >
            {titulo}
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.9}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[
            styles.btnRegistro,
            tipo === "vendedora" ? styles.btnVendedora : styles.btnPrincipal,
          ]}
          onPress={() =>
            tipo === "usuaria"
              ? router.push("/registro/usuaria")
              : router.push("/registro/vendedor")
          }
        >
          <Text style={styles.btnIcono}>📝</Text>
          <Text
            style={[
              styles.btnTexto,
              tipo === "vendedora" && styles.textoBlanco,
            ]}
          >
            Registrate
          </Text>
        </TouchableOpacity>

        {tipo === "vendedora" && (
          <Animated.Text
            style={[
              styles.notaVendedora,
              {
                opacity: tarjetaLoginAnim,
                transform: [
                  {
                    translateY: tarjetaLoginAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            ✅ Únete a nuestra red de vendedoras confiables
          </Animated.Text>
        )}
      </Animated.View>
    );
  };

  const TarjetaLogin = ({
    tipo,
    titulo,
    icono,
  }: {
    tipo: "usuaria";
    titulo: string;
    icono: string;
  }) => {
    const scaleValue = useRef(new Animated.Value(1)).current;
    const shakeAnim = useRef(new Animated.Value(0)).current;

    const handlePressIn = () => {
      Animated.spring(scaleValue, {
        toValue: 0.95,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }).start();
    };

    const handlePressOut = () => {
      Animated.spring(scaleValue, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }).start();
    };

    const handleLogin = () => {
      // Animación de shake
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: 10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: -10,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 5,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Redirigir a la pantalla de login unificada
        router.push("/login");
      });
    };

    return (
      <Animated.View
        style={[
          styles.tarjeta,
          {
            transform: [{ scale: scaleValue }, { translateX: shakeAnim }],
            opacity: tarjetaRegistroAnim,
          },
        ]}
      >
        <View style={styles.tarjetaHeader}>
          <Text style={styles.tarjetaIcono}>{icono}</Text>
          <Text style={styles.tarjetaTitulo}>{titulo}</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.9}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={styles.btnLogin}
          onPress={handleLogin}
        >
          <Text style={styles.btnIcono}>🔑</Text>
          <Text style={styles.btnTexto}>
            Iniciar sesión
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor={colores.rosaClaro} barStyle="dark-content" />

      {/* Navbar con logo de imagen y eslogan - SIN MENÚ HAMBURGUESA */}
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
          {/* Logo de imagen y eslogan - Centrado */}
          <View style={styles.logoContainerCentered}>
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
                style={styles.logoImageCentered}
                resizeMode="contain"
              />
            </Animated.View>

            <Animated.Text
              style={[
                styles.esloganCentered,
                {
                  opacity: esloganOpacity,
                  transform: [{ translateY: esloganTranslate }],
                },
              ]}
            >
              Protección y Seguridad para la Mujer
            </Animated.Text>
          </View>
        </View>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <Animated.View
          style={[
            styles.hero,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <Text style={styles.heroTitulo}>
            Tu seguridad,{"\n"}
            <Text style={styles.heroDestacado}>nuestra prioridad</Text>
          </Text>

          <Text style={styles.heroDescripcion}>
            SafeHER es la plataforma de seguridad diseñada especialmente para
            mujeres. Conectamos usuarias con vendedoras de productos de
            seguridad.
          </Text>

          {/* Tarjetas de autenticación - separadas por tipo */}
          <View style={styles.tarjetasContainer}>
            <View style={styles.tarjetasFila}>
              <Text style={styles.tarjetasSubtitulo}>📝 Regístrate</Text>
              <TarjetaRegistro
                tipo="usuaria"
                titulo="¿Queres ser parte del cambio?"
                icono="👤"
              />
              <TarjetaRegistro
                tipo="vendedora"
                titulo="¿Eres Emprendedora?"
                icono="💼"
              />
            </View>

            <View style={styles.tarjetasFila}>
              <Text style={styles.tarjetasSubtitulo}>🔑 Inicia sesión</Text>
              <TarjetaLogin
                tipo="usuaria"
                titulo="¿Ya tienes cuenta?"
                icono="👤"
              />
            </View>
          </View>

          {/* Estadísticas */}
          <Animated.View
            style={[
              styles.estadisticas,
              {
                opacity: estadisticasAnim,
                transform: [
                  {
                    scale: estadisticasAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.8, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            {[
              { numero: "10K+", etiqueta: "👤 Usuarias" },
              { numero: "500+", etiqueta: "💼 Vendedoras" },
              { numero: "24/7", etiqueta: "🛡️ Protección" },
            ].map((item, index) => (
              <Animated.View
                key={index}
                style={[
                  styles.estadistica,
                  {
                    transform: [
                      {
                        translateY: estadisticasAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [20 * (index + 1), 0],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <Text style={styles.numero}>{item.numero}</Text>
                <Text style={styles.etiqueta}>{item.etiqueta}</Text>
              </Animated.View>
            ))}
          </Animated.View>
        </Animated.View>

        {/* Características */}
        <View style={styles.caracteristicas}>
          <Text style={styles.tituloSeccion}>
            ¿Por qué elegir <Text style={styles.destacado}>SafeHER</Text>?
          </Text>

          <View style={styles.gridCaracteristicas}>
            {[
              {
                icono: "🚨",
                titulo: "Botón de emergencia",
                desc: "Alerta inmediata",
                color: colores.morado,
              },
              {
                icono: "🛍️",
                titulo: "Marketplace seguro",
                desc: "Vendedoras verificadas",
                color: colores.rosa,
              },
              {
                icono: "👥",
                titulo: "Red de apoyo",
                desc: "Comunidad segura",
                color: colores.lila,
              },
              {
                icono: "📚",
                titulo: "Recursos educativos",
                desc: "Guías y consejos",
                color: colores.moradoClaro,
              },
            ].map((item, index) => {
              const cardAnim = useRef(new Animated.Value(0)).current;

              useEffect(() => {
                Animated.delay(index * 100).start(() => {
                  Animated.spring(cardAnim, {
                    toValue: 1,
                    friction: 6,
                    tension: 40,
                    useNativeDriver: true,
                  }).start();
                });
              }, []);

              return (
                <Animated.View
                  key={index}
                  style={[
                    styles.tarjetaCaracteristica,
                    {
                      opacity: cardAnim,
                      transform: [
                        {
                          translateY: cardAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [50, 0],
                          }),
                        },
                        {
                          scale: cardAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: [0.8, 1],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.iconoWrapper,
                      { backgroundColor: item.color },
                    ]}
                  >
                    <Text style={styles.iconoCaracteristica}>{item.icono}</Text>
                  </View>
                  <Text style={styles.caracteristicaTitulo}>{item.titulo}</Text>
                  <Text style={styles.caracteristicaDesc}>{item.desc}</Text>
                </Animated.View>
              );
            })}
          </View>
        </View>

        {/* Footer */}
        <Animated.View
          style={[
            styles.footer,
            {
              opacity: fadeAnim,
              transform: [
                {
                  translateY: fadeAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.footerLogoContainer}>
            <Image
              source={logoImage}
              style={styles.footerLogoImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.footerTexto}>
            Protegiendo y empoderando a mujeres
          </Text>
          <Text style={styles.copyright}>
            © 2024 SafeHER. Todos los derechos reservados.
          </Text>
        </Animated.View>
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
    justifyContent: "center", // Centrado en lugar de space-between
    alignItems: "center",
    paddingHorizontal: 20,
  },
  logoContainerCentered: {
    alignItems: "center", // Centrar el contenido
    width: "100%",
  },
  logoImageContainer: {
    marginBottom: 2,
    alignItems: "center",
  },
  logoImage: {
    width: 250,
    height: 75,
  },
  logoImageCentered: {
    width: 250,
    height: 75,
  },
  eslogan: {
    fontSize: 11,
    color: colores.negro,
    fontWeight: "500",
    letterSpacing: 2,
  },
  esloganCentered: {
    fontSize: 11,
    color: colores.negro,
    fontWeight: "500",
    letterSpacing: 2,
    textAlign: "center",
  },
  // Eliminados todos los estilos relacionados con menú hamburguesa y modal
  hero: {
    padding: 20,
  },
  heroTitulo: {
    fontSize: 32,
    fontWeight: "800",
    color: colores.moradoOscuro,
    marginBottom: 15,
  },
  heroDestacado: {
    color: colores.morado,
    fontWeight: "600",
  },
  heroDescripcion: {
    fontSize: 14,
    color: colores.gris,
    lineHeight: 22,
    marginBottom: 25,
  },
  tarjetasContainer: {
    gap: 30,
    marginBottom: 30,
  },
  tarjetasFila: {
    gap: 15,
  },
  tarjetasSubtitulo: {
    fontSize: 18,
    fontWeight: "600",
    color: colores.moradoOscuro,
    marginBottom: 5,
  },
  tarjeta: {
    backgroundColor: colores.blanco,
    padding: 20,
    borderRadius: 20,
    shadowColor: colores.moradoOscuro,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 5,
    position: "relative",
    overflow: "hidden",
  },
  glowEffect: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
  },
  tarjetaVendedora: {
    backgroundColor: colores.moradoClaro,
  },
  tarjetaHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 15,
  },
  tarjetaIcono: {
    fontSize: 28,
  },
  tarjetaTitulo: {
    fontSize: 18,
    fontWeight: "600",
    color: colores.moradoOscuro,
  },
  textoBlanco: {
    color: colores.blanco,
  },
  btnRegistro: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  btnPrincipal: {
    backgroundColor: colores.lila,
    borderWidth: 2,
    borderColor: colores.morado,
  },
  btnVendedora: {
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 2,
    borderColor: colores.blanco,
  },
  btnLogin: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colores.lila,
    borderWidth: 2,
    borderColor: colores.morado,
  },
  btnLoginVendedora: {
    backgroundColor: "transparent",
    borderColor: colores.blanco,
  },
  btnIcono: {
    fontSize: 16,
  },
  btnTexto: {
    fontSize: 14,
    fontWeight: "600",
    color: colores.moradoOscuro,
  },
  notaVendedora: {
    fontSize: 12,
    color: colores.blanco,
    textAlign: "center",
    marginTop: 10,
    opacity: 0.9,
  },
  estadisticas: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
  },
  estadistica: {
    alignItems: "center",
  },
  numero: {
    fontSize: 24,
    fontWeight: "800",
    color: colores.moradoOscuro,
  },
  etiqueta: {
    fontSize: 12,
    color: colores.gris,
  },
  caracteristicas: {
    padding: 20,
    backgroundColor: colores.blanco,
  },
  tituloSeccion: {
    fontSize: 24,
    fontWeight: "700",
    color: colores.moradoOscuro,
    textAlign: "center",
    marginBottom: 30,
  },
  destacado: {
    color: colores.morado,
  },
  gridCaracteristicas: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  tarjetaCaracteristica: {
    width: (width - 50) / 2,
    backgroundColor: colores.blanco,
    padding: 20,
    borderRadius: 20,
    marginBottom: 15,
    shadowColor: colores.moradoOscuro,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  iconoWrapper: {
    width: 50,
    height: 50,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  iconoCaracteristica: {
    fontSize: 24,
    color: colores.blanco,
  },
  caracteristicaTitulo: {
    fontSize: 16,
    fontWeight: "600",
    color: colores.moradoOscuro,
    marginBottom: 5,
  },
  caracteristicaDesc: {
    fontSize: 12,
    color: colores.gris,
  },
  footer: {
    backgroundColor: colores.moradoOscuro,
    padding: 30,
    alignItems: "center",
  },
  footerLogoContainer: {
    marginBottom: 15,
  },
  footerLogoImage: {
    width: 150,
    height: 75,
  },
  footerTexto: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
    marginBottom: 20,
  },
  copyright: {
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
    textAlign: "center",
  },
});