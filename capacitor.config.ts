import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.farming.management',
  appName: 'Farming Management',
  webDir: 'out',
  server: {
    androidScheme: 'https',
    cleartext: true,
    // url: 'http://YOUR_DEPLOYED_WEBSITE.com' // ⚠️ CRITICAL: Un-comment and set this to your live site URL to load the app
  }
};

export default config;
