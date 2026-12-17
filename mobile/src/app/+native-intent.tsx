// Las vueltas desde el navegador (Mercado Pago a wedshare://pago y el login con Google a
// wedshare://auth-callback) las recibe openAuthSessionAsync, que cierra la ventana. Expo Router
// también las recibe como un link y, como no son pantallas, mostraba "Unmatched Route".
// Acá se ignoran: la app se queda en la pantalla en la que estaba (por ejemplo, Paquetes).
const BROWSER_RETURNS = /^(wedshare:)?\/*(pago|auth-callback)(\/|\?|#|$)/;

export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  if (BROWSER_RETURNS.test(path)) {
    return initial ? '/' : '';
  }
  return path;
}
