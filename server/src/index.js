import { app } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';

async function bootstrap() {
  await connectDatabase();
  app.listen(env.port, () => {
    console.log(`[server] LeetPulse API listening on http://localhost:${env.port}`);
    console.log(
      `[ai] Primary model: ${env.geminiModel} | Fallback: ${env.geminiFallbackModel} | Key configured: ${Boolean(env.geminiApiKey && !env.geminiApiKey.startsWith('your_'))}`
    );
  });
}

bootstrap();
