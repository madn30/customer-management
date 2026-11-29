import { createApp } from './app.ts';
import { loadEnv } from './env.ts';

if (process.send) {
  process.on('uncaughtExceptionMonitor', (error) => {
    process.send?.({ type: 'api-failed', message: error.message });
  });
}

const env = loadEnv();

const HOST = '127.0.0.1';

createApp().listen(env.PORT, HOST, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server listening on http://${HOST}:${env.PORT}`);
  process.send?.('api-ready');
});
