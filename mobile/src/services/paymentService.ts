import * as WebBrowser from 'expo-web-browser';

import { PlanId, PlansInfo } from '../models/Plan';
import { apiRequest } from './apiClient';

export function getPlans() {
  return apiRequest<PlansInfo>('GET', '/payments/plans');
}

// Abre el pago de Mercado Pago en una ventana del navegador. Al cerrarla (o al volver desde
// la página de Wedshare después de pagar), le pide a la API que revise el pago y devuelve
// los paquetes actualizados.
export async function payPlan(plan: PlanId) {
  const { url } = await apiRequest<{ url: string }>('POST', '/payments/checkout', { plan });
  await WebBrowser.openAuthSessionAsync(url, 'wedshare://pago');
  return syncPayments();
}

// Revisa en Mercado Pago si ya se aprobó el pago.
export function syncPayments() {
  return apiRequest<PlansInfo>('POST', '/payments/sync');
}
