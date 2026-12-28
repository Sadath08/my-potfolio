"""Zero-dependency SMTP email utility for contact notifications and admin replies."""
import html
import logging
import smtplib
from email.message import EmailMessage
from flask import current_app

logger = logging.getLogger(__name__)


def smtp_configured() -> bool:
    return bool(
        current_app.config.get('SMTP_HOST')
        and current_app.config.get('SMTP_USER')
        and current_app.config.get('SMTP_PASSWORD')
    )


def _send_email(
    to_email: str,
    subject: str,
    plain_body: str,
    html_body: str | None = None,
    reply_to: str | None = None,
) -> tuple[bool, str | None]:
    if not smtp_configured():
        logger.info('SMTP not configured; skipping email delivery to %s', to_email)
        return False, 'SMTP is not configured on the server.'

    host = current_app.config['SMTP_HOST']
    port = int(current_app.config.get('SMTP_PORT', 587))
    user = current_app.config['SMTP_USER']
    password = current_app.config['SMTP_PASSWORD']
    from_email = current_app.config.get('SMTP_FROM') or user

    msg = EmailMessage()
    msg['Subject'] = subject
    msg['From'] = from_email
    msg['To'] = to_email
    if reply_to:
        msg['Reply-To'] = reply_to
    msg.set_content(plain_body)
    if html_body:
        msg.add_alternative(html_body, subtype='html')

    try:
        if port == 465:
            with smtplib.SMTP_SSL(host, port, timeout=12) as server:
                server.login(user, password)
                server.send_message(msg)
        else:
            with smtplib.SMTP(host, port, timeout=12) as server:
                server.starttls()
                server.login(user, password)
                server.send_message(msg)
        return True, None
    except Exception as exc:
        logger.warning('Failed to send email to %s: %s', to_email, exc)
        return False, str(exc)


def send_contact_notification(entry, owner_email: str) -> bool:
    """Notify the portfolio owner by email when a visitor submits the contact form."""
    target = (current_app.config.get('NOTIFY_EMAIL') or owner_email or '').strip()
    if not target:
        return False

    site_url = current_app.config.get('PUBLIC_SITE_URL', '').rstrip('/')
    inbox_url = f'{site_url}/admin/messages' if site_url else '/admin/messages'
    subject = f'[Portfolio Contact] {entry.subject}'

    plain_body = (
        f'You received a new message on your portfolio.\n\n'
        f'From: {entry.name} <{entry.email}>\n'
        f'Subject: {entry.subject}\n\n'
        f'Message:\n{entry.message}\n\n'
        f'---\n'
        f'Manage & reply in your inbox: {inbox_url}\n'
    )

    html_body = f"""
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #0c0d12; color: #f4f4f6; border: 1px solid #262936; border-radius: 14px; padding: 28px;">
      <p style="font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #22d3ee; margin: 0 0 8px;">New Portfolio Message</p>
      <h2 style="margin: 0 0 18px; font-size: 20px; color: #ffffff;">{html.escape(entry.subject)}</h2>
      <p style="margin: 0 0 6px; font-size: 14px; color: #d4d4d8;"><strong>From:</strong> {html.escape(entry.name)}</p>
      <p style="margin: 0 0 18px; font-size: 14px; color: #d4d4d8;"><strong>Email:</strong> <a href="mailto:{html.escape(entry.email)}" style="color: #60a5fa;">{html.escape(entry.email)}</a></p>
      <div style="background: #141722; border: 1px solid #262936; border-radius: 10px; padding: 16px; font-size: 14px; line-height: 1.6; color: #e4e4e7; white-space: pre-wrap;">{html.escape(entry.message)}</div>
      <div style="margin-top: 22px;">
        <a href="{html.escape(inbox_url)}" style="display: inline-block; background: #3b82f6; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: 600; padding: 10px 18px; border-radius: 8px;">Open Admin Inbox</a>
      </div>
    </div>
    """

    ok, _ = _send_email(
        to_email=target,
        subject=subject,
        plain_body=plain_body,
        html_body=html_body,
        reply_to=entry.email,
    )
    return ok


def send_admin_reply_email(entry, reply_text: str, sender_name: str, owner_email: str) -> tuple[bool, str | None]:
    """Send the admin's reply to the visitor who submitted the contact form."""
    subject = f'Re: {entry.subject}'
    plain_body = (
        f'Hello {entry.name},\n\n'
        f'{reply_text}\n\n'
        f'Best regards,\n{sender_name}\n\n'
        f'--- Original Message ---\n'
        f'{entry.message}\n'
    )
    html_body = f"""
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; color: #18181b; line-height: 1.6;">
      <p>Hello {html.escape(entry.name)},</p>
      <div style="white-space: pre-wrap;">{html.escape(reply_text)}</div>
      <p style="margin-top: 20px;">Best regards,<br/><strong>{html.escape(sender_name)}</strong></p>
      <hr style="border: none; border-top: 1px solid #e4e4e7; margin: 24px 0;" />
      <p style="font-size: 12px; color: #71717a; margin-bottom: 6px;">Original message:</p>
      <div style="font-size: 13px; color: #52525b; white-space: pre-wrap; border-left: 3px solid #cbd5e1; padding-left: 12px;">{html.escape(entry.message)}</div>
    </div>
    """
    return _send_email(
        to_email=entry.email,
        subject=subject,
        plain_body=plain_body,
        html_body=html_body,
        reply_to=owner_email or None,
    )
