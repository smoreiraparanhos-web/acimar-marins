// Site estático, sem servidor.
import { defineConfig } from 'astro/config';

export default defineConfig({
  // site: 'https://www.exemplo.com.br',   // PREENCHER quando houver domínio: ativa a URL canônica
  base: process.env.BASE_PATH || '/',
  build: {
    assets: 'arquivos',
    inlineStylesheets: 'never',             // a CSP não permite estilos embutidos
    assetsPrefix: process.env.RELATIVO ? '.' : undefined,   // prévia em subpasta desconhecida
  },
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
