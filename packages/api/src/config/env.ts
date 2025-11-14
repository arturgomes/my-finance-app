import { z } from 'zod';

const envSchema = z.object({
  // MongoDB
  MONGODB_URI: z.string().url('MONGODB_URI must be a valid URL'),

  // JWT
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters for security'),

  // Server
  PORT: z
    .string()
    .regex(/^\d+$/, 'PORT must be a number')
    .transform(Number)
    .pipe(z.number().int().positive())
    .default('3000')
    .catch(3000),

  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development')
    .catch('development'),

  // CORS
  FRONTEND_URL: z.string().url().default('http://localhost:5173').catch('http://localhost:5173'),

  // Upload
  MAX_UPLOAD_SIZE: z
    .string()
    .regex(/^\d+$/, 'MAX_UPLOAD_SIZE must be a number')
    .optional()
    .default('10485760') // 10MB
    .catch('10485760')
    .transform(Number),

  // Cron Jobs
  ENABLE_CRON_JOBS: z
    .string()
    .transform((val) => val !== 'false')
    .default('true')
    .catch(true),

  // Redis (for PDF processing queue)
  REDIS_URL: z.string().url('REDIS_URL must be a valid URL').default('redis://localhost:6379'),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Validated environment variables.
 * Application will fail to start if required variables are missing or invalid.
 */
export const env: Env = (() => {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      // biome-ignore lint/suspicious/noConsole: Required for startup error reporting
      console.error('❌ Invalid environment variables:\n');
      for (const issue of error.issues) {
        // biome-ignore lint/suspicious/noConsole: Required for startup error reporting
        console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
      }
      // biome-ignore lint/suspicious/noConsole: Required for startup error reporting
      console.error('\nPlease check your .env file and ensure all required variables are set.');
      // biome-ignore lint/suspicious/noConsole: Required for startup error reporting
      console.error('See .env.example for reference.\n');
    }
    process.exit(1);
  }
})();
