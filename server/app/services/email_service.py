"""Email service for sending OTP and notifications."""
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List
import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


class EmailService:
    """Service for sending emails via SMTP."""
    
    def __init__(self):
        self.smtp_host = settings.SMTP_HOST
        self.smtp_port = settings.SMTP_PORT
        self.smtp_user = settings.SMTP_USER
        self.smtp_password = settings.SMTP_PASSWORD
        self.email_from = settings.EMAIL_FROM
        self.email_from_name = settings.EMAIL_FROM_NAME
    
    def send_email(
        self,
        to_email: str,
        subject: str,
        html_content: str,
        text_content: str = None
    ) -> bool:
        """Send an email."""
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['Subject'] = subject
            msg['From'] = f"{self.email_from_name} <{self.email_from}>"
            msg['To'] = to_email
            
            # Add text and HTML parts
            if text_content:
                part1 = MIMEText(text_content, 'plain')
                msg.attach(part1)
            
            part2 = MIMEText(html_content, 'html')
            msg.attach(part2)
            
            # Send email
            with smtplib.SMTP(self.smtp_host, self.smtp_port) as server:
                server.starttls()
                server.login(self.smtp_user, self.smtp_password)
                server.send_message(msg)
            
            logger.info(f"Email sent successfully to {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {e}")
            return False
    
    def send_otp_email(self, to_email: str, otp_code: str, full_name: str = None) -> bool:
        """Send OTP verification email."""
        subject = "Verify Your Email - AIS by Aceable AI"
        
        greeting = f"Hi {full_name}," if full_name else "Hello,"
        
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                }}
                .container {{
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                }}
                .header {{
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 30px;
                    text-align: center;
                    border-radius: 10px 10px 0 0;
                }}
                .content {{
                    background: #f9f9f9;
                    padding: 30px;
                    border-radius: 0 0 10px 10px;
                }}
                .otp-box {{
                    background: white;
                    border: 2px solid #667eea;
                    border-radius: 8px;
                    padding: 20px;
                    text-align: center;
                    margin: 20px 0;
                }}
                .otp-code {{
                    font-size: 32px;
                    font-weight: bold;
                    color: #667eea;
                    letter-spacing: 8px;
                    margin: 10px 0;
                }}
                .footer {{
                    text-align: center;
                    margin-top: 20px;
                    color: #666;
                    font-size: 12px;
                }}
                .warning {{
                    background: #fff3cd;
                    border-left: 4px solid #ffc107;
                    padding: 10px;
                    margin: 20px 0;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>✨ Email Verification</h1>
                    <p>AIS by Aceable AI</p>
                </div>
                <div class="content">
                    <p>{greeting}</p>
                    <p>Thank you for registering with AIS! To complete your registration, please verify your email address using the OTP code below:</p>
                    
                    <div class="otp-box">
                        <p style="margin: 0; color: #666;">Your Verification Code</p>
                        <div class="otp-code">{otp_code}</div>
                        <p style="margin: 0; color: #666; font-size: 14px;">Valid for 10 minutes</p>
                    </div>
                    
                    <p>Enter this code on the verification page to activate your account.</p>
                    
                    <div class="warning">
                        <strong>⚠️ Security Notice:</strong> Never share this code with anyone. Our team will never ask for your verification code.
                    </div>
                    
                    <p>If you didn't request this verification, please ignore this email or contact our support team.</p>
                    
                    <p>Best regards,<br>The AIS Team</p>
                </div>
                <div class="footer">
                    <p>© 2024 AIS by Aceable AI. All rights reserved.</p>
                    <p>This is an automated email. Please do not reply.</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        text_content = f"""
        {greeting}
        
        Thank you for registering with AIS by Aceable AI!
        
        Your verification code is: {otp_code}
        
        This code is valid for 10 minutes.
        
        If you didn't request this verification, please ignore this email.
        
        Best regards,
        The AIS Team
        """
        
        return self.send_email(to_email, subject, html_content, text_content)
    
    def send_welcome_email(self, to_email: str, full_name: str) -> bool:
        """Send welcome email after successful verification."""
        subject = "Welcome to AIS - Let's Get Started!"
        
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                }}
                .container {{
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                }}
                .header {{
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 30px;
                    text-align: center;
                    border-radius: 10px 10px 0 0;
                }}
                .content {{
                    background: #f9f9f9;
                    padding: 30px;
                    border-radius: 0 0 10px 10px;
                }}
                .feature-box {{
                    background: white;
                    border-radius: 8px;
                    padding: 15px;
                    margin: 10px 0;
                    border-left: 4px solid #667eea;
                }}
                .cta-button {{
                    display: inline-block;
                    background: #667eea;
                    color: white;
                    padding: 12px 30px;
                    text-decoration: none;
                    border-radius: 5px;
                    margin: 20px 0;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🎉 Welcome to AIS!</h1>
                    <p>Your AI-Powered Career Journey Starts Here</p>
                </div>
                <div class="content">
                    <p>Hi {full_name},</p>
                    <p>Congratulations! Your email has been verified and your account is now active.</p>
                    
                    <h3>What's Next?</h3>
                    
                    <div class="feature-box">
                        <strong>📝 Create Your Resume</strong>
                        <p>Use our AI-powered resume builder to create ATS-optimized resumes tailored to specific job descriptions.</p>
                    </div>
                    
                    <div class="feature-box">
                        <strong>🎯 Track Applications</strong>
                        <p>Keep track of all your job applications in one place with our intuitive dashboard.</p>
                    </div>
                    
                    <div class="feature-box">
                        <strong>🤖 AI Interview Prep</strong>
                        <p>Get personalized interview questions and practice with our AI assistant.</p>
                    </div>
                    
                    <div style="text-align: center;">
                        <a href="http://localhost:3000/dashboard" class="cta-button">Go to Dashboard</a>
                    </div>
                    
                    <p>If you have any questions, feel free to reach out to our support team.</p>
                    
                    <p>Best regards,<br>The AIS Team</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        return self.send_email(to_email, subject, html_content)


# Singleton instance
email_service = EmailService()
