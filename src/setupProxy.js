const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function(app) {
  app.use(
    '/api/video',
    createProxyMiddleware({
      target: 'https://s3.ru1.storage.beget.cloud',
      changeOrigin: true,
      pathRewrite: {
        '^/api/video': '/bd4dc6fa9409-idealistic-cindy/baners/32281',
      },
    })
  );
};