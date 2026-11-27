import { AppLink } from '../../components/AppLink';

// Encabezado: logo, links a las secciones y "Crear mi invitación".
export function LandingHeader() {
  return (
    <header style={{ position: 'relative', zIndex: '5' }}>
      <div
        className="lp-wrap"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          minHeight: '84px',
        }}
      >
        <a
          href="/"
          style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: '#2E2418' }}
        >
          <svg
            width="32"
            height="28"
            viewBox="0 0 24 21"
            fill="none"
            role="img"
            aria-label="Wedshare"
            style={{ display: 'block' }}
          >
            <path
              d="M8.128 0.0883789C7.04 0.357449 6.0928 1.17747 5.5808 2.26656C5.184 3.15064 5.2224 4.44474 5.6704 5.29038C6.2464 6.37947 9.4464 11.5558 9.5616 11.5943C9.6128 11.6071 9.8816 11.2483 10.1504 10.7871L10.6496 9.94143L9.856 8.63452C7.1936 4.32942 7.1296 4.20129 7.1296 3.70159C7.1296 2.99689 7.5136 2.4075 8.2176 2.04874C8.7296 1.77967 8.8576 1.76686 9.3312 1.89499C9.9968 2.07437 10.7392 2.72782 11.1488 3.49659C11.3152 3.81691 11.4816 4.07316 11.52 4.07316C11.5584 4.07316 11.7248 3.81691 11.8912 3.49659C12.2752 2.76626 13.0304 2.07437 13.6192 1.9078C14.7712 1.60029 15.872 2.47156 15.872 3.70159C15.872 4.20129 15.6672 4.58568 14.1696 7.02011C13.2352 8.53202 11.5072 11.3508 10.3168 13.2728C8.5632 16.1172 8.128 16.745 8 16.6041C7.9104 16.5144 6.6176 14.4131 5.12 11.953C3.6096 9.48017 2.304 7.36606 2.2016 7.23793C2.048 7.07136 1.8048 7.02011 0.9984 7.02011C0.4352 7.02011 0 7.07136 0 7.14824C0 7.28918 7.7568 20.0507 8 20.3198C8.128 20.4608 8.4224 20.0507 9.536 18.2057C10.304 16.95 11.6736 14.6822 12.608 13.1703C17.9712 4.38067 17.9712 4.39348 17.6896 3.08658C17.3952 1.63873 16.3968 0.549641 15.0016 0.152443C14.0416 -0.129438 13.0176 0.0499401 12.1088 0.652143L11.456 1.07497L10.9184 0.664955C10.1632 0.0883789 9.0624 -0.142252 8.128 0.0883789Z"
              fill="#2A1F14"
            />
            <path
              d="M20.2752 8.08348C19.9168 8.66006 18.624 10.7742 17.408 12.7858C16.192 14.7974 15.1296 16.5143 15.04 16.604C14.9248 16.7321 14.7456 16.5528 14.1824 15.6559L13.4784 14.5411L12.992 15.2843C12.736 15.6943 12.4928 16.1043 12.4544 16.1812C12.4288 16.2709 12.9664 17.2703 13.6448 18.4106C14.6176 19.9994 14.9376 20.435 15.04 20.3197C15.1168 20.23 15.5904 19.4869 16.0896 18.6797C21.8368 9.23663 23.04 7.23784 23.04 7.13533C23.04 7.07127 22.5664 7.02002 21.9904 7.02002H20.928L20.2752 8.08348Z"
              fill="#2A1F14"
            />
          </svg>
          <span style={{ fontSize: '22px', fontWeight: '700', letterSpacing: '-0.01em' }}>Wedshare</span>
        </a>
        <nav className="lp-navlinks" aria-label="Principal" style={{ gap: '32px' }}>
          <a href="#como" style={{ color: '#2E2418', textDecoration: 'none', fontSize: '15px', fontWeight: '600' }}>
            Cómo funciona
          </a>
          <a
            href="#plantillas"
            style={{ color: '#2E2418', textDecoration: 'none', fontSize: '15px', fontWeight: '600' }}
          >
            Plantillas
          </a>
          <a
            href="#funciones"
            style={{ color: '#2E2418', textDecoration: 'none', fontSize: '15px', fontWeight: '600' }}
          >
            Funciones
          </a>
          <a href="#precios" style={{ color: '#2E2418', textDecoration: 'none', fontSize: '15px', fontWeight: '600' }}>
            Precios
          </a>
          <a href="#faq" style={{ color: '#2E2418', textDecoration: 'none', fontSize: '15px', fontWeight: '600' }}>
            Preguntas
          </a>
        </nav>
        <AppLink
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            borderRadius: '999px',
            fontFamily: 'inherit',
            fontWeight: '700',
            letterSpacing: '0.02em',
            textDecoration: 'none',
            cursor: 'pointer',
            background: '#2A1F14',
            color: '#F7F1E6',
            border: '0',
            minHeight: '44px',
            padding: '0 20px',
            fontSize: '14px',
          }}
        >
          Crear mi invitación
        </AppLink>
      </div>
    </header>
  );
}
