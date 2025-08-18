import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      service: 'Gmail',
      auth: {
        user: 'dollarrami75@gmail.com',
        pass: 'tdco ogya momt kdee',
      },
    });
  }

  /**
   * Sends a verification code email to the user
   * @param email User's email address
   * @param name User's name
   * @param verificationCode 6-digit verification code
   * @returns Promise<void>
   */
  async sendVerificationEmail(
    email: string,
    name: string,
    verificationCode: string,
  ): Promise<void> {
    try {
      const mailOptions = {
        from: 'dollarrami75@gmail.com',
        to: email,
        subject: 'Email Verification - Verify Your Account',
        html: this.getVerificationEmailTemplate(name, verificationCode),
      };

      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Verification email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send verification email to ${email}:`,
        error instanceof Error ? error.message : String(error),
      );
      throw new Error('Failed to send verification email');
    }
  }

  /**
   * Sends a password reset email to the user
   * @param email User's email address
   * @param resetCode 6-digit reset code for password reset
   * @returns Promise<void>
   */
  async sendPasswordResetEmail(
    email: string,
    resetCode: string,
  ): Promise<void> {
    try {
      const mailOptions = {
        from: 'dollarrami75@gmail.com',
        to: email,
        subject: 'Password Reset Request - Your 6-Digit Code',
        html: this.getPasswordResetEmailTemplate(resetCode),
      };

      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Password reset email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send password reset email to ${email}:`,
        error instanceof Error ? error.message : String(error),
      );
      throw new Error('Failed to send password reset email');
    }
  }

  /**
   * Sends a welcome email to newly verified users
   * @param email User's email address
   * @param name User's name
   * @returns Promise<void>
   */
  async sendWelcomeEmail(email: string, name: string): Promise<void> {
    try {
      const mailOptions = {
        from: 'dollarrami75@gmail.com',
        to: email,
        subject: 'Welcome to Our App!',
        html: this.getWelcomeEmailTemplate(name),
      };

      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Welcome email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send welcome email to ${email}:`,
        error instanceof Error ? error.message : String(error),
      );
      // Don't throw error for welcome email as it's not critical
    }
  }

  /**
   * Sends a verification success email
   * @param email User's email address
   * @param name User's name
   * @returns Promise<void>
   */
  async sendVerificationSuccessEmail(
    email: string,
    name: string,
  ): Promise<void> {
    try {
      const mailOptions = {
        from: 'dollarrami75@gmail.com',
        to: email,
        subject: 'Email Verified Successfully!',
        html: this.getVerificationSuccessEmailTemplate(name),
      };

      await this.transporter.sendMail(mailOptions);
      this.logger.log(`Verification success email sent to ${email}`);
    } catch (error) {
      this.logger.error(
        `Failed to send verification success email to ${email}:`,
        error instanceof Error ? error.message : String(error),
      );
      // Don't throw error for success email as it's not critical
    }
  }

  /**
   * Generates HTML template for verification email
   */
  private getVerificationEmailTemplate(
    name: string,
    verificationCode: string,
  ): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verification</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #007bff; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 5px 5px; }
          .verification-code { background: #007bff; color: white; font-size: 32px; font-weight: bold; text-align: center; padding: 20px; margin: 20px 0; border-radius: 5px; letter-spacing: 5px; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Email Verification</h1>
          </div>
          <div class="content">
            <h2>Hello ${name}!</h2>
            <p>Thank you for signing up! To complete your registration, please use the verification code below:</p>
            
            <div class="verification-code">${verificationCode}</div>
            
            <p><strong>Important:</strong></p>
            <ul>
              <li>This code will expire in 15 minutes</li>
              <li>Never share this code with anyone</li>
              <li>If you didn't request this verification, please ignore this email</li>
            </ul>
            
            <div class="warning">
              <strong>Security Notice:</strong> Our team will never ask for this verification code via phone, email, or any other communication method.
            </div>
            
            <p>If you have any questions, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>Best regards,<br>Your App Team</p>
            <p>This is an automated message, please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generates HTML template for password reset email
   */
  private getPasswordResetEmailTemplate(resetCode: string): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset Request</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc3545; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 5px 5px; }
          .reset-code { 
            display: inline-block; 
            padding: 20px; 
            background-color: #dc3545; 
            color: white; 
            font-size: 32px; 
            font-weight: bold; 
            text-align: center; 
            border-radius: 10px; 
            margin: 20px 0; 
            letter-spacing: 5px;
            font-family: 'Courier New', monospace;
          }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <h2>Password Reset</h2>
            <p>You requested a password reset for your account.</p>
            <p>Your 6-digit reset code is:</p>
            
            <div class="reset-code">${resetCode}</div>
            
            <p><strong>Important:</strong></p>
            <ul>
              <li>This code will expire in 15 minutes</li>
              <li>If you didn't request this reset, please ignore this email</li>
              <li>Your password will remain unchanged until you complete the reset process</li>
            </ul>
            
            <div class="warning">
              <strong>Security Notice:</strong> Our team will never ask for your password or send you password reset codes unless you specifically request them.
            </div>
            
            <p>If you have any questions, please contact our support team.</p>
          </div>
          <div class="footer">
            <p>Best regards,<br>Your App Team</p>
            <p>This is an automated message, please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generates HTML template for welcome email
   */
  private getWelcomeEmailTemplate(name: string): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Our App!</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #28a745; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 5px 5px; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Our App!</h1>
          </div>
          <div class="content">
            <h2>Hello ${name}!</h2>
            <p>🎉 Congratulations! Your email has been successfully verified.</p>
            <p>You now have full access to all features of our application.</p>
            
            <p><strong>What's next?</strong></p>
            <ul>
              <li>Complete your profile</li>
              <li>Explore our features</li>
              <li>Start using the app</li>
            </ul>
            
            <p>If you have any questions or need assistance, our support team is here to help!</p>
          </div>
          <div class="footer">
            <p>Best regards,<br>Your App Team</p>
            <p>This is an automated message, please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generates HTML template for verification success email
   */
  private getVerificationSuccessEmailTemplate(name: string): string {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verified Successfully!</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #28a745; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 5px 5px; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Email Verified!</h1>
          </div>
          <div class="content">
            <h2>Hello ${name}!</h2>
            <p>🎉 Your email has been successfully verified!</p>
            <p>You now have full access to all features of our application.</p>
            
            <p><strong>Account Status:</strong> <span style="color: #28a745; font-weight: bold;">VERIFIED ✅</span></p>
            
            <p>Thank you for completing the verification process. Your account is now fully activated.</p>
          </div>
          <div class="footer">
            <p>Best regards,<br>Your App Team</p>
            <p>This is an automated message, please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}
