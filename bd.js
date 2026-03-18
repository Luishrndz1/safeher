// backend/bd.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

import { BASE_URL } from "../SafeHer/app/servidor_url.tsx";// tu servidor

export const obtenerToken = async () => {
  const token = await AsyncStorage.getItem("token");
  return token;
};

// Función genérica para hacer fetch con token
export const apiFetch = async (endpoint: string, options: any = {}) => {
  const token = await obtenerToken();

  if (!token) throw new Error("Sesión expirada");

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Error en la API");

  return data;
};