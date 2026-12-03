import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ccn.micmobile',
  appName: 'CcnMicMobile',
  webDir: 'dist',
  server: {
    androidScheme: 'http',
  },
};

export default config;