import ENV from "@/config/env";

interface ResetPasswordEmailProps {
  otp: string;
  userName?: string;
}

export const getResetPasswordEmailTemplate = ({
  otp,
  userName = "User",
}: ResetPasswordEmailProps): string => {
  const appName = ENV.APP_NAME || "Our App";

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset your password - ${appName}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #000000; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #ffffff;">
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #000000; padding: 20px;">
        <tr>
          <td align="center">
            <div style="max-width: 465px; margin: 0 auto; background-color: #000000; padding: 20px; text-align: left;">
              
              <div style="text-align: center; margin-top: 40px;">
                <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -1px; color: #ffffff;">
                  ${appName}
                </h1>
              </div>

              <h2 style="margin: 32px 0; text-align: center; font-size: 24px; font-weight: 400; color: #ffffff;">
                Reset Your <strong>Password</strong>
              </h2>

              <p style="font-size: 14px; color: #ffffff; margin-bottom: 16px;">
                Hello ${userName},
              </p>

              <p style="font-size: 14px; line-height: 1.6; color: #ffffff; margin-bottom: 24px;">
                We received a request to reset your password for your <strong>${appName}</strong> account. Please use the following One-Time Password (OTP) to proceed:
              </p>

              <div style="margin: 32px 0; border: 1px solid #333333; border-radius: 8px; background-color: #111111; padding: 24px; text-align: center;">
                <p style="margin: 0; padding-left: 12px; font-size: 36px; font-weight: bold; letter-spacing: 12px; color: #ffffff;">
                  ${otp}
                </p>
              </div>

              <div style="border-left: 4px solid #6b7280; border-radius: 4px; background-color: #1a1a1a; padding: 12px; margin-bottom: 24px;">
                <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #d1d5db;">
                  <strong>Note:</strong> This code expires in <strong>5 minutes</strong>. Please do not share it with anyone.
                </p>
              </div>

              <p style="margin-top: 24px; font-size: 14px; line-height: 1.6; color: #9ca3af;">
                If you didn't request a password reset, you can safely ignore this email or contact support if you have concerns.
              </p>

              <hr style="margin: 24px 0; border: none; border-top: 1px solid #333333;" />

              <p style="font-size: 14px; color: #9ca3af; margin: 0;">
                Cheers,<br />
                The ${appName} Team
              </p>
              
            </div>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};
