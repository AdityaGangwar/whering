import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.whering.app',
  appName: 'Whering',
  webDir: 'dist',
  backgroundColor: '#FFEBD4',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#FFEBD4',
  },
};

export default config;
