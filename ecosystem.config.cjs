module.exports = {
  apps: [{
    name: 'flsc',
    script: './bootstrap-wrapper.js',
    cwd: '/home/kim/repos/flsc',
    wait_ready: true,
    listen_timeout: 8000,
    kill_timeout: 5000,
    autorestart: true,
    env: { PORT: 40910, NODE_ENV: 'production', FLSC_API_KEY: 'dclub-api-key-2025-secure' }
  }]
};
