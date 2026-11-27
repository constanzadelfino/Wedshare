// Precios: el gratis y los dos paquetes. Los precios y el límite del gratis tienen que
// coincidir con api/src/models/plan.ts.
const PLANS = [
  { name: 'Gratis', price: '$0', limit: 'Hasta 30 personas' },
  { name: 'Wedshare', price: '$35.000', limit: 'Hasta 150 personas' },
  { name: 'Wedshare Plus', price: '$55.000', limit: 'Sin límite de personas' },
];

const card = {
  background: '#FFFDF8',
  border: '1px solid color-mix(in srgb, #2E2418 14%, #F7F1E6)',
  borderRadius: '20px',
  padding: '28px',
  display: 'flex',
  flexDirection: 'column',
  gap: '6px',
  boxShadow: '0 14px 34px rgba(46,36,24,0.06)',
} as const;

export function PricingSection() {
  return (
    <section id="precios" className="lp-sec">
      <div className="lp-wrap" style={{ maxWidth: '880px' }}>
        <div style={{ textAlign: 'center', marginLeft: 'auto', marginRight: 'auto', maxWidth: '760px' }}>
          <div className="lp-eyebrow" style={{ color: '#7A5B22' }}>
            Precios
          </div>
          <h2 className="lp-h2" style={{ color: '#2E2418' }}>
            Gratis hasta 30 personas
          </h2>
          <p
            className="lp-lead"
            style={{
              margin: '0 0 8px',
              maxWidth: '620px',
              color: 'color-mix(in srgb, #2E2418 72%, #F7F1E6)',
              marginLeft: 'auto',
              marginRight: 'auto',
            }}
          >
            Con hasta 30 personas, Wedshare es gratis y funciona completo. Si invitás a más, elegís un
            paquete según la cantidad de invitados y lo pagás una sola vez.
          </p>
        </div>
        <div className="lp-grid3" style={{ marginTop: '40px' }}>
          {PLANS.map((plan) => (
            <div key={plan.name} style={card}>
              <span style={{ fontSize: '14px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#7A5B22' }}>
                {plan.name}
              </span>
              <span style={{ fontSize: '44px', fontWeight: 300, color: '#2E2418', lineHeight: 1.15 }}>{plan.price}</span>
              <span style={{ fontSize: '17px', fontWeight: 600, color: '#2E2418' }}>{plan.limit}</span>
            </div>
          ))}
        </div>
        <p
          style={{
            margin: '24px auto 0',
            maxWidth: '640px',
            textAlign: 'center',
            fontSize: '16px',
            lineHeight: 1.6,
            color: 'color-mix(in srgb, #2E2418 72%, #F7F1E6)',
          }}
        >
          Todos incluyen las plantillas, la confirmación por familia, regalos, playlist, el QR de
          ingreso y los avisos al celular. El pago se hace con Mercado Pago.
        </p>
      </div>
    </section>
  );
}
