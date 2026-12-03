import type { ConfigContext, ExpoConfig } from 'expo/config';

// Toma app.json y le suma el archivo de Firebase para los avisos en Android.
// En EAS viene de la variable secreta GOOGLE_SERVICES_JSON; en la compu, del archivo local
// google-services.json (no se sube al repositorio).
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  android: {
    ...config.android,
    googleServicesFile: process.env.GOOGLE_SERVICES_JSON ?? './google-services.json',
  },
});
