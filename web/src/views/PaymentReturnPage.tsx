import { useEffect } from 'react';

import { HeartLogo } from '../components/HeartLogo';

// Mercado Pago trae a los novios acá después de pagar. Se intenta volver solo a la app
// (wedshare://pago cierra la ventana del pago); si no, queda el botón.
const APP_RETURN_URL = 'wedshare://pago';

export function PaymentReturnPage() {
  const status = new URLSearchParams(window.location.search).get('status');
  const approved = status === 'approved';

  useEffect(() => {
    window.location.href = APP_RETURN_URL;
  }, []);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-bg px-5 text-center text-ink">
      <span className="text-gold">
        <HeartLogo width={40} height={35} />
      </span>
      <h1 className="m-0 text-[20px] font-semibold" role="status">
        {approved ? 'Recibimos tu pago' : 'Volvé a la app de Wedshare'}
      </h1>
      <p className="m-0 max-w-[360px] text-[16px] leading-[1.55] text-muted">
        {approved
          ? 'Volvé a la app: tu paquete se activa solo y ya podés enviar los links.'
          : 'Si completaste el pago, el paquete se activa solo en la app.'}
      </p>
      <a href={APP_RETURN_URL} className="btn btn-solid mt-2">
        Volver a la app
      </a>
    </main>
  );
}
