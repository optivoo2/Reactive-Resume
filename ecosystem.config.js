// PM2 Production Configuration for Reactive Resume
module.exports = {
  apps: [{
    name: 'reactive-resume',
    script: 'dist/apps/server/main.js',

    // Performance settings
    instances: 'max', // Use all CPU cores
    exec_mode: 'cluster',

    // Environment
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },

    // Logging
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true,
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',

    // Memory management
    max_memory_restart: '1G',

    // Auto-restart settings
    autorestart: true,
    watch: false,
    max_restarts: 10,
    min_uptime: '10s',

    // Health monitoring
    health_check_interval: 30000, // 30 seconds
    health_check_grace_period: 10000, // 10 seconds

    // Advanced settings
    kill_timeout: 5000,
    listen_timeout: 3000,

    // Source map support for better error traces
    source_map_support: true,

    // Merge logs from all instances
    merge_logs: true,

    // Environment-specific settings
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000,
      // Enable production optimizations
      NODE_OPTIONS: '--max-old-space-size=2048'
    }
  }],

  // Deployment configuration
  deploy: {
    production: {
      user: 'ubuntu',
      host: ['your-server-ip'],
      ref: 'origin/main',
      repo: 'https://github.com/AmruthPillai/Reactive-Resume.git',
      path: '/home/ubuntu/reactive-resume',
      'post-deploy': 'pnpm install --frozen-lockfile && pnpm build && pm2 reload ecosystem.config.js --env production',
      'pre-setup': 'apt update && apt install git -y'
    }
  }
};
