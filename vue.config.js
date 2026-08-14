const { defineConfig } = require('@vue/cli-service');

module.exports = defineConfig({
  transpileDependencies: true,
  css: {
    loaderOptions: {
      sass: {
        sassOptions: {
          silenceDeprecations: ['color-functions', 'global-builtin', 'import'],
          quietDeps: true,
        },
      },
      scss: {
        sassOptions: {
          silenceDeprecations: ['color-functions', 'global-builtin', 'import'],
          quietDeps: true,
        },
      },
    },
  },
  pwa: {
    name: process.env.VUE_APP_BUSINESS_NAME || 'Mi Negocio',
    themeColor: process.env.VUE_APP_PRIMARY_COLOR || '#FF8F00',
    appleMobileWebAppCapable: 'yes',
    appleMobileWebAppStatusBarStyle: 'black',
    manifestOptions: {
      background_color: '#f7f7f7',
      display: 'standalone',
      scope: '/',
      start_url: '/',
      icons: [
        {
          src: './img/icons/lubricentro-192x192.png',
          sizes: '192x192',
          type: 'image/png'
        },
        {
          src: './img/icons/lubricentro-512x512.png',
          sizes: '512x512',
          type: 'image/png'
        }
      ]
    },
    workboxOptions: {
      skipWaiting: true,
      clientsClaim: true,
      // Cache de rutas de la app (app shell — red available, cache fallback)
      runtimeCaching: [
        {
          // API del backend propio
          urlPattern: new RegExp('^' + (process.env.VUE_APP_API_URL || 'http://localhost:3000')),
          handler: 'NetworkFirst',
          options: {
            cacheName: 'api-backend',
            networkTimeoutSeconds: 10,
            expiration: { maxEntries: 50, maxAgeSeconds: 300 },
          },
        },
        {
          // Cotizaciones externas (dólar e inflación) — ok cachear más tiempo
          urlPattern: /dolarapi\.com|argentinadatos\.com/,
          handler: 'StaleWhileRevalidate',
          options: {
            cacheName: 'api-external',
            expiration: { maxEntries: 10, maxAgeSeconds: 900 },
          },
        },
      ],
    },
  },
  devServer: {
    host: '0.0.0.0',
    allowedHosts: 'all',
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        pathRewrite: { '^/api': '' },
      },
    },
  },
  configureWebpack: {
    optimization: {
      splitChunks: {
        chunks: 'all',
        cacheGroups: {
          // Vendor chunk: librerías de node_modules con carga inicial
          vendors: {
            name: 'chunk-vendors',
            test: /[\\/]node_modules[\\/]/,
            priority: 10,
            chunks: 'initial',
          },
          // Código compartido entre 2+ rutas
          common: {
            name: 'chunk-common',
            minChunks: 2,
            priority: 5,
            chunks: 'initial',
            reuseExistingChunk: true,
          },
        },
      },
    },
  },
});
