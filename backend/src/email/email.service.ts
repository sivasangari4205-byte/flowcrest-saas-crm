import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: any;
  private from: string;

  constructor(private config: ConfigService) {
    const host = this.config.get<string>('SMTP_HOST');
    this.from = this.config.get<string>('SMTP_FROM') || 'Flowcrest CRM <noreply@flowcrest.com>';

    if (host && host !== 'smtp.placeholder.com') {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const nodemailer = require('nodemailer');
      this.transporter = nodemailer.createTransport({
        host,
        port: this.config.get<number>('SMTP_PORT') || 587,
        secure: false,
        auth: {
          user: this.config.get<string>('SMTP_USER'),
          pass: this.config.get<string>('SMTP_PASS'),
        },
      });
    }
  }

  async send(payload: EmailPayload): Promise<boolean> {
    if (!this.transporter) {
      this.logger.log(`[EMAIL DEMO] To: ${payload.to} | Subject: ${payload.subject}`);
      return true; // simulate success
    }
    try {
      await this.transporter.sendMail({ from: this.from, ...payload });
      return true;
    } catch (err) {
      this.logger.error('Email send failed', err);
      return false;
    }
  }

  // --- Pre-built templates ---

  async sendWelcome(to: string, name: string, orgName: string) {
    return this.send({
      to,
      subject: `Welcome to ${orgName} — You're in!`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
          <h2 style="color:#7C3AED">Welcome, ${name}! 🎉</h2>
          <p>You've been added to <strong>${orgName}</strong> on Flowcrest CRM.</p>
          <p>Log in at <a href="${process.env.FRONTEND_URL}">${process.env.FRONTEND_URL}</a></p>
          <hr/>
          <p style="color:#888;font-size:12px">Flowcrest CRM · Unsubscribe</p>
        </div>`,
    });
  }

  async sendLeadWon(to: string, salesRep: string, customerName: string, value: number) {
    return this.send({
      to,
      subject: `🏆 Deal Won: ${customerName}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
          <h2 style="color:#7C3AED">Deal Closed! 🏆</h2>
          <p><strong>${salesRep}</strong> just won a deal with <strong>${customerName}</strong>.</p>
          <p>Deal value: <strong>₹${value.toLocaleString()}</strong></p>
          <hr/>
          <p style="color:#888;font-size:12px">Flowcrest CRM</p>
        </div>`,
    });
  }

  async sendTicketCreated(to: string, issue: string, customerName: string, ticketId: string) {
    return this.send({
      to,
      subject: `New Support Ticket: ${issue}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
          <h2 style="color:#7C3AED">New Ticket #${ticketId.slice(0,6).toUpperCase()}</h2>
          <p>A new support ticket has been created for <strong>${customerName}</strong>.</p>
          <p><strong>Issue:</strong> ${issue}</p>
          <hr/>
          <p style="color:#888;font-size:12px">Flowcrest CRM</p>
        </div>`,
    });
  }

  async sendTicketClosed(to: string, issue: string, ticketId: string) {
    return this.send({
      to,
      subject: `Ticket Resolved: ${issue}`,
      html: `
        <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
          <h2 style="color:#22c55e">Ticket Resolved ✅</h2>
          <p>Ticket <strong>#${ticketId.slice(0,6).toUpperCase()}</strong> has been closed.</p>
          <p><strong>Issue:</strong> ${issue}</p>
          <hr/>
          <p style="color:#888;font-size:12px">Flowcrest CRM</p>
        </div>`,
    });
  }

  async sendCustom(to: string, subject: string, body: string) {
    return this.send({
      to,
      subject,
      html: `<div style="font-family:sans-serif;max-width:560px;margin:0 auto">${body}<hr/><p style="color:#888;font-size:12px">Flowcrest CRM</p></div>`,
    });
  }
}
