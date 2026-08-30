const ENV = {
  // Application Configuration
  NODE_ENV: process.env.NODE_ENV!,
  APP_NAME: process.env.APP_NAME!,
  TIMEZONE: process.env.TIMEZONE!,
  COMPANY_NAME: process.env.COMPANY_NAME!,
  COMPANY_ADDRESS: process.env.COMPANY_ADDRESS!,
  COMPANY_BIN: process.env.COMPANY_BIN!,
  // Database Configuration
  MONGODB_URI: process.env.MONGODB_URI!,
  // API Configuration
  APP_URL: process.env.APP_URL!,
  API_BASE_URL: process.env.API_BASE_URL!,
  CHROME_EXECUTABLE_PATH: process.env.CHROME_EXECUTABLE_PATH!,
  // Authentication Configuration
  BCRYPT_SALT_ROUNDS: process.env.BCRYPT_SALT_ROUNDS!,
  // JWT Configuration
  JWT_SECRET_KEY: process.env.JWT_SECRET_KEY!,
  JWT_ACCESS_TOKEN_SECRET: process.env.JWT_ACCESS_TOKEN_SECRET!,
  JWT_REFRESH_TOKEN_SECRET: process.env.JWT_REFRESH_TOKEN_SECRET!,
  JWT_IMPERSONATE_TOKEN_SECRET: process.env.JWT_IMPERSONATE_TOKEN_SECRET!,
  // Token Expiration Configuration
  JWT_SECRET_EXPIRES_IN: process.env.JWT_SECRET_EXPIRES_IN!,
  JWT_ACCESS_TOKEN_EXPIRES_IN: process.env.JWT_ACCESS_TOKEN_EXPIRES_IN!,
  JWT_REFRESH_TOKEN_EXPIRES_IN: process.env.JWT_REFRESH_TOKEN_EXPIRES_IN!,
  JWT_IMPERSONATE_TOKEN_EXPIRES_IN:
    process.env.JWT_IMPERSONATE_TOKEN_EXPIRES_IN!,
  // SMTP Configuration
  SMTP_HOST: process.env.SMTP_HOST!,
  SMTP_PORT: process.env.SMTP_PORT!,
  SMTP_SECURE: process.env.SMTP_SECURE!,
  SMTP_USER: process.env.SMTP_USER!,
  SMTP_PASS: process.env.SMTP_PASS!,
  EMAIL_FROM_NAME: process.env.EMAIL_FROM_NAME!,
  EMAIL_FROM_ADDRESS: process.env.EMAIL_FROM_ADDRESS!,
};

export default ENV;
