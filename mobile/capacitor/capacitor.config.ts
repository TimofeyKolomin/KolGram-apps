import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kolomin.kolgram',
  appName: 'KolGram',
  webDir: 'www',
  server: {
    // Замените на ваш реальный домен на relaxdev
    url: 'https://kolgram.relaxdev.ru',
    cleartext: false
  }
};

export default config;
