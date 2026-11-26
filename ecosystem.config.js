module.exports = {
  apps: [
    {
      name: "jahez-trade-co",
      cwd: __dirname,
      script: "node_modules/next/dist/bin/next",
      interpreter: "/usr/bin/node",
      args: "start --port 3001",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      restart_delay: 5000,
      watch: false,
      max_memory_restart: "1G",
      env_production: {
        NODE_ENV: "production",
        PORT: 3001,
      },
    },
  ],
};
