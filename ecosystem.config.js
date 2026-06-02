module.exports = {
  apps: [{
    name: 'flsc',
    script: './bootstrap-wrapper.js',
    cwd: '/root/kim/flsc',
    wait_ready: true,
    listen_timeout: 8000,
    kill_timeout: 5000,
    autorestart: true,
    env: { PORT: 40910, NODE_ENV: 'production' }
  }]
};
