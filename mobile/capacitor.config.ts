import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'sn.uasz.unipod.fablab',
  appName: 'FabLab UNIPOD-UASZ',
  webDir: '../frontend/dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      backgroundColor: '#0F6B3A',
    },
    StatusBar: {
      backgroundColor: '#0F6B3A',
      style: 'DARK',
    },
  },
};

export default config;
