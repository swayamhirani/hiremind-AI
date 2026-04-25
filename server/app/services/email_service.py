"""Email service using Resend API with graceful fallback."""
from app.core.config import settings

async def send_welcome_email(to_email: str, name: str) -> bool:
    """Send welcome email after registration."""
    subject = "Welcome to HireMind AI 🚀"
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f0f1a; color: #fff; padding: 40px; border-radius: 16px;">
        <h1 style="color: #6366f1;">Welcome to HireMind AI, {name}! 🎉</h1>
        <p style="color: #a0a0b0;">Your intelligent interview preparation journey starts now.</p>
        <div style="background: #1a1a2e; padding: 20px; border-radius: 12px; margin: 20px 0;">
            <h3 style="color: #6366f1;">Get Started:</h3>
            <ul style="color: #a0a0b0;">
                <li>📄 Upload your resume for ATS analysis</li>
                <li>🎯 Take a mock interview for your target role</li>
                <li>🗺️ Generate your personalized learning roadmap</li>
            </ul>
        </div>
        <a href="{settings.FRONTEND_URL}/dashboard" style="background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block;">Start Your Journey →</a>
        <p style="color: #555; margin-top: 30px; font-size: 12px;">HireMind AI — Intelligent Interview Preparation</p>
    </div>
    """
    return await _send_email(to_email, subject, html)

async def send_password_reset_email(to_email: str, reset_token: str, name: str) -> bool:
    """Send password reset email."""
    reset_url = f"{settings.FRONTEND_URL}/reset-password?token={reset_token}"
    subject = "Reset Your HireMind AI Password"
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f0f1a; color: #fff; padding: 40px; border-radius: 16px;">
        <h1 style="color: #6366f1;">Password Reset Request</h1>
        <p style="color: #a0a0b0;">Hi {name}, click the button below to reset your password. This link expires in 1 hour.</p>
        <a href="{reset_url}" style="background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; margin: 20px 0;">Reset Password →</a>
        <p style="color: #555; font-size: 12px;">If you didn't request this, ignore this email.</p>
    </div>
    """
    return await _send_email(to_email, subject, html)

async def send_interview_report_email(to_email: str, name: str, score: float, role: str) -> bool:
    """Send interview completion report."""
    subject = f"Your {role} Interview Report — Score: {score:.1f}/100"
    html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f0f1a; color: #fff; padding: 40px; border-radius: 16px;">
        <h1 style="color: #6366f1;">Interview Complete! 🎯</h1>
        <p style="color: #a0a0b0;">Hi {name}, here's your {role} interview summary.</p>
        <div style="background: #1a1a2e; padding: 30px; border-radius: 12px; text-align: center; margin: 20px 0;">
            <div style="font-size: 64px; font-weight: bold; color: {'#22c55e' if score >= 70 else '#f59e0b' if score >= 50 else '#ef4444'};">{score:.1f}</div>
            <div style="color: #a0a0b0; font-size: 18px;">out of 100</div>
        </div>
        <a href="{settings.FRONTEND_URL}/dashboard" style="background: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block;">View Full Report →</a>
    </div>
    """
    return await _send_email(to_email, subject, html)

async def _send_email(to: str, subject: str, html: str) -> bool:
    """Core email sending via Resend API."""
    if not settings.RESEND_API_KEY:
        print(f"📧 [MOCK EMAIL] To: {to} | Subject: {subject}")
        return True
    try:
        import resend
        resend.api_key = settings.RESEND_API_KEY
        params = {
            "from": "HireMind AI <noreply@hiremind.ai>",
            "to": [to],
            "subject": subject,
            "html": html,
        }
        resend.Emails.send(params)
        return True
    except Exception as e:
        print(f"⚠️ Email send failed: {e}")
        return False
