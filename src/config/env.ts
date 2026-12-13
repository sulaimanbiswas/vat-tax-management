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
  ADMIN_LOGIN_OTP_ENABLED: process.env.ADMIN_LOGIN_OTP_ENABLED === "true",
  // JWT Configuration
  JWT_ACCESS_TOKEN_SECRET: process.env.JWT_ACCESS_TOKEN_SECRET!,
  // Token Expiration Configuration
  JWT_ACCESS_TOKEN_EXPIRES_IN: process.env.JWT_ACCESS_TOKEN_EXPIRES_IN!,
  JWT_REFRESH_TOKEN_EXPIRES_IN: process.env.JWT_REFRESH_TOKEN_EXPIRES_IN!,
  TRUSTED_CLIENT_IP_HEADER: process.env.TRUSTED_CLIENT_IP_HEADER,
  // SMTP Configuration
  SMTP_HOST: process.env.SMTP_HOST!,
  SMTP_PORT: process.env.SMTP_PORT!,
  SMTP_SECURE: process.env.SMTP_SECURE!,
  SMTP_USER: process.env.SMTP_USER!,
  SMTP_PASS: process.env.SMTP_PASS!,
  EMAIL_FROM_NAME: process.env.EMAIL_FROM_NAME!,
  EMAIL_FROM_ADDRESS: process.env.EMAIL_FROM_ADDRESS!,
};

export const getAccessTokenSecret = () => {
  const secret = ENV.JWT_ACCESS_TOKEN_SECRET;
  if (
    !secret ||
    Buffer.byteLength(secret) < 32 ||
    new Set(secret).size < 12 ||
    /^your[_-]/i.test(secret)
  ) {
    throw new Error(
      "Configure a unique, randomly generated access token secret",
    );
  }
  return secret;
};

const tokenLifetime = (value: string | undefined, fallback: number) => {
  const seconds = Number(value);
  return Number.isSafeInteger(seconds) && seconds > 0
    ? Math.min(seconds, fallback)
    : fallback;
};

export const accessTokenLifetime = tokenLifetime(
  ENV.JWT_ACCESS_TOKEN_EXPIRES_IN,
  900,
);
export const refreshTokenLifetime = tokenLifetime(
  ENV.JWT_REFRESH_TOKEN_EXPIRES_IN,
  604800,
);

export default ENV;
