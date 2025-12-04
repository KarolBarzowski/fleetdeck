import nodemailer from 'nodemailer';
import { IInvitation, Invitation, InvitationStatus } from '../../models/Invitation';
import { IUser, User } from '../../models/User';
import { Tenant } from '../../models/Tenant';
import { getInvitationEmail } from './templates/invitation';
import jwt from 'jsonwebtoken';
import { getPasswordResetEmail } from './templates/passwordReset';
import axios from 'axios';

const validateSMTPConfig = () => {
  const requiredEnvVars = [
    'SMTP_HOST',
    'SMTP_PORT',
    'SMTP_USER',
    'SMTP_PASS',
    'JWT_SECRET',
    'FRONTEND_URL',
  ];
  const missingVars = requiredEnvVars.filter((varName) => !process.env[varName]);

  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }
};

validateSMTPConfig();

const testSMTPConnection = async () => {
  try {
    console.log('Testing SMTP connection...');
    console.log('SMTP Config:', {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_PORT === '465',
      user: process.env.SMTP_USER ? '***' : 'NOT SET',
      pass: process.env.SMTP_PASS ? '***' : 'NOT SET',
    });

    const testTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      connectionTimeout: 10000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
    } as any);

    await testTransporter.verify();
    console.log('SMTP connection verified successfully');
    return true;
  } catch (error) {
    console.error('SMTP connection failed:', error);
    console.error('Error details:', {
      code: (error as any)?.code,
      command: (error as any)?.command,
      response: (error as any)?.response,
    });

    if ((error as any)?.code === 'ETIMEDOUT') {
      console.error('🔍 TROUBLESHOOTING TIPS:');
      console.error('1. Check if your SMTP provider allows connections from cloud platforms');
      console.error('2. Try different ports: 587 (TLS), 465 (SSL), or 25 (unencrypted)');
      console.error('3. Consider switching to a cloud-friendly provider like SendGrid or Mailgun');
      console.error('4. Verify your SMTP_HOST is correct and accessible');
      console.error('5. Check if your SMTP provider requires IP whitelisting');
    }

    return false;
  }
};

const createSMTPTransporter = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const port = Number(process.env.SMTP_PORT);

  console.log(
    'Creating SMTP transporter for environment:',
    isProduction ? 'production' : 'development'
  );
  console.log('SMTP settings:', {
    host: process.env.SMTP_HOST,
    port: port,
    secure: port === 465,
  });

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: isProduction ? 30000 : 60000,
    greetingTimeout: isProduction ? 15000 : 30000,
    socketTimeout: isProduction ? 30000 : 60000,
    tls: {
      rejectUnauthorized: false,
      ciphers: 'SSLv3',
    },
    pool: !isProduction,
    maxConnections: isProduction ? 1 : 5,
    maxMessages: isProduction ? 10 : 100,
    rateDelta: isProduction ? 60000 : 20000,
    rateLimit: isProduction ? 1 : 5,
    ignoreTLS: false,
    requireTLS: port === 587,
  } as any);
};

const transporter = createSMTPTransporter();

const sendInvitationEmail = async (invitation: IInvitation, invitedBy: IUser) => {
  try {
    const sender = await User.findById(invitation.invitedBy);
    const tenant = await Tenant.findById(invitation.tenantId);

    if (!sender || !tenant) {
      throw new Error('Sender or tenant not found');
    }

    const token = jwt.sign({ email: invitation.email }, process.env.JWT_SECRET as string);

    const html = getInvitationEmail({
      tenantName: tenant.name,
      senderName: `${sender.firstName} ${sender.lastName}`,
      invitationLink: `${process.env.FRONTEND_URL}/zaproszenie?token=${token}`,
    });

    const mailOptions = {
      from: `"FleetDeck" <noreply@${process.env.MAILGUN_DOMAIN || 'yourdomain.com'}>`,
      to: invitation.email,
      subject: `Zaproszenie do organizacji ${tenant.name}`,
      html,
    };

    const shouldUseApiDirectly = process.env.MAIL_USE_API === 'true';
    if (shouldUseApiDirectly) {
      await sendViaMailgunAPI(mailOptions);
    } else {
      try {
        await transporter.sendMail(mailOptions);
      } catch (smtpError) {
        if (isNetworkEmailError(smtpError)) {
          await sendViaMailgunAPI(mailOptions);
        } else {
          throw smtpError as Error;
        }
      }
    }

    await Invitation.updateOne(
      { _id: invitation._id },
      {
        $set: {
          status: InvitationStatus.PENDING,
          invitedAt: Date.now(),
          invitedBy: invitedBy._id,
          token,
        },
      }
    );
  } catch (error) {
    let errorMessage = 'Unknown error';
    if (error instanceof Error) {
      if (error.message.includes('ETIMEDOUT') || error.message.includes('timeout')) {
        errorMessage = `SMTP connection timeout. Please check your SMTP server settings and network connectivity. Original error: ${error.message}`;
      } else if (error.message.includes('ECONNREFUSED')) {
        errorMessage = `SMTP connection refused. Please verify the SMTP host and port settings. Original error: ${error.message}`;
      } else if (error.message.includes('EAUTH')) {
        errorMessage = `SMTP authentication failed. Please check your SMTP username and password. Original error: ${error.message}`;
      } else if (error.message.includes('ENOTFOUND')) {
        errorMessage = `SMTP host not found. Please verify the SMTP host address. Original error: ${error.message}`;
      } else {
        errorMessage = error.message;
      }
    }

    throw new Error(`Error sending invitation email: ${errorMessage}`);
  }
};

const sendPasswordResetEmail = async (email: string, token: string) => {
  try {
    const resetLink = `${process.env.FRONTEND_URL}/resetuj-haslo/${token}`;

    const html = getPasswordResetEmail({
      resetLink,
    });

    const mailOptions = {
      from: `"FleetDeck" <noreply@${process.env.MAILGUN_DOMAIN || 'yourdomain.com'}>`,
      to: email,
      subject: 'Resetowanie hasła',
      html,
    };

    const shouldUseApiDirectly = process.env.MAIL_USE_API === 'true';
    if (shouldUseApiDirectly) {
      await sendViaMailgunAPI(mailOptions);
    } else {
      try {
        await transporter.sendMail(mailOptions);
      } catch (smtpError) {
        if (isNetworkEmailError(smtpError)) {
          await sendViaMailgunAPI(mailOptions);
        } else {
          throw smtpError as Error;
        }
      }
    }
  } catch (error) {
    let errorMessage = 'Unknown error';
    if (error instanceof Error) {
      if (error.message.includes('ETIMEDOUT') || error.message.includes('timeout')) {
        errorMessage = `SMTP connection timeout. Please check your SMTP server settings and network connectivity. Original error: ${error.message}`;
      } else if (error.message.includes('ECONNREFUSED')) {
        errorMessage = `SMTP connection refused. Please verify the SMTP host and port settings. Original error: ${error.message}`;
      } else if (error.message.includes('EAUTH')) {
        errorMessage = `SMTP authentication failed. Please check your SMTP username and password. Original error: ${error.message}`;
      } else if (error.message.includes('ENOTFOUND')) {
        errorMessage = `SMTP host not found. Please verify the SMTP host address. Original error: ${error.message}`;
      } else {
        errorMessage = error.message;
      }
    }

    throw new Error(`Error sending password reset email: ${errorMessage}`);
  }
};

type BasicMail = { from: string; to: string; subject: string; html: string };

const isNetworkEmailError = (err: unknown) => {
  const message = (err as any)?.message as string | undefined;
  const code = (err as any)?.code as string | undefined;
  return (
    code === 'ETIMEDOUT' ||
    code === 'ECONNREFUSED' ||
    code === 'ENOTFOUND' ||
    (typeof message === 'string' &&
      (message.includes('ETIMEDOUT') ||
        message.includes('timeout') ||
        message.includes('ECONNREFUSED') ||
        message.includes('ENOTFOUND')))
  );
};

const sendViaMailgunAPI = async ({ from, to, subject, html }: BasicMail) => {
  const domain = process.env.MAILGUN_DOMAIN;
  const apiKey = process.env.MAILGUN_API_KEY;
  if (!domain || !apiKey) {
    throw new Error('Mailgun API not configured (MAILGUN_DOMAIN or MAILGUN_API_KEY missing)');
  }

  const baseUrl =
    process.env.MAILGUN_API_BASE_URL ||
    (process.env.MAILGUN_REGION === 'eu'
      ? 'https://api.eu.mailgun.net'
      : 'https://api.mailgun.net');
  const url = `${baseUrl}/v3/${domain}/messages`;
  const body = new URLSearchParams();
  body.append('from', from);
  body.append('to', to);
  body.append('subject', subject);
  body.append('html', html);

  try {
    await axios.post(url, body.toString(), {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      auth: { username: 'api', password: apiKey },
      timeout: 15000,
    });
  } catch (err) {
    const status = (err as any)?.response?.status as number | undefined;
    const data = (err as any)?.response?.data;
    const apiMessage =
      typeof data === 'string' ? data : data?.message || data?.error || JSON.stringify(data || {});
    throw new Error(
      `Mailgun API error${status ? ` ${status}` : ''}: ${
        apiMessage || (err as any)?.message || 'Unknown error'
      }`
    );
  }
};

const testMultipleSMTPConfigs = async () => {
  const configs = [
    { port: 587, secure: false, name: 'Port 587 (TLS)' },
    { port: 465, secure: true, name: 'Port 465 (SSL)' },
    { port: 25, secure: false, name: 'Port 25 (Unencrypted)' },
  ];

  console.log('Testing multiple SMTP configurations...');

  for (const config of configs) {
    try {
      console.log(`Testing ${config.name}...`);
      const testTransporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: config.port,
        secure: config.secure,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
        connectionTimeout: 5000,
        greetingTimeout: 3000,
        socketTimeout: 5000,
      } as any);

      await testTransporter.verify();
      console.log(`✅ ${config.name} - SUCCESS!`);
      return { success: true, config };
    } catch (error) {
      console.log(`❌ ${config.name} - FAILED: ${(error as any)?.code || 'Unknown error'}`);
    }
  }

  return { success: false, config: null };
};

if (process.env.NODE_ENV === 'production') {
  testSMTPConnection().then((success) => {
    if (!success) {
      console.warn('⚠️  Primary SMTP connection test failed. Testing alternatives...');
      testMultipleSMTPConfigs().then((result) => {
        if (result.success) {
          console.log(`✅ Found working configuration: ${result.config?.name}`);
          console.log(
            'Consider updating your SMTP_PORT environment variable to:',
            result.config?.port
          );
        } else {
          console.error('❌ All SMTP configurations failed. Email sending will not work.');
          console.error(
            'Please check your SMTP provider settings or consider switching providers.'
          );
        }
      });
    }
  });
}

const emailsService = {
  sendInvitationEmail,
  sendPasswordResetEmail,
  testSMTPConnection,
  testMultipleSMTPConfigs,
};

export { emailsService };
