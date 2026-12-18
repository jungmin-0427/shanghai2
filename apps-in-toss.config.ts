import { defineConfig } from '@apps-in-toss/web-framework/config';
import { TOSS_APP_NAME } from './lib/travel';

export default defineConfig({
  appName: TOSS_APP_NAME,
  brand: {
    primaryColor: '#D4271B',
  },
  webView: {},
  permissions: [{ name: 'clipboard', access: 'write' }],
  webBundleDir: 'dist',
});
