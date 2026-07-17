package com.dmerms.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;
    
    // Configurable sender address if needed, or rely on properties
    private static final String SENDER = "dmerms.noreply@gmail.com";
    private static final String BRANDING_HEADER = 
            "<div style='background-color:#0f172a; color:#fff; padding:20px; text-align:center; border-radius:8px 8px 0 0;'>" +
            "  <h2 style='margin:0; font-family: Arial, sans-serif;'>DMERMS</h2>" +
            "  <p style='margin:5px 0 0 0; font-size:12px; color:#94a3b8;'>Disaster Management and Emergency Response</p>" +
            "</div>";
    private static final String BRANDING_FOOTER = 
            "<div style='margin-top:20px; padding-top:20px; border-top:1px solid #e2e8f0; font-size:12px; color:#64748b; font-family: Arial, sans-serif; text-align:center;'>" +
            "  <p>This is an automated message from the DMERMS system. Please do not reply.</p>" +
            "</div>";

    @Async
    public void sendOTP(String toEmail, String otp) {
        log.info("OTP: {}", otp);
        String subject = "DMERMS Verification Code";
        String content = "<div style='font-family: Arial, sans-serif; max-width:600px; margin:0 auto; border:1px solid #e2e8f0; border-radius:8px;'>"
                + BRANDING_HEADER
                + "<div style='padding:30px; color:#334155;'>"
                + "  <h3 style='margin-top:0;'>Verification Required</h3>"
                + "  <p>Your verification code is:</p>"
                + "  <div style='background:#f1f5f9; font-size:24px; font-weight:bold; letter-spacing:4px; color:#0f172a; padding:15px; text-align:center; border-radius:6px; margin:20px 0;'>" + otp + "</div>"
                + "  <p>Valid for 5 minutes.</p>"
                + "  <p style='color:#ef4444; font-weight:bold;'>Never share this code with anyone.</p>"
                + "</div>"
                + BRANDING_FOOTER
                + "</div>";

        sendHtmlEmail(toEmail, subject, content);
    }

    @Async
    public void sendPasswordReset(String toEmail, String resetLink) {
        String subject = "DMERMS Password Reset Request";
        String content = "<div style='font-family: Arial, sans-serif; max-width:600px; margin:0 auto; border:1px solid #e2e8f0; border-radius:8px;'>"
                + BRANDING_HEADER
                + "<div style='padding:30px; color:#334155;'>"
                + "  <h3 style='margin-top:0;'>Password Reset</h3>"
                + "  <p>We received a request to reset your password. Click the link below to set a new password:</p>"
                + "  <div style='text-align:center; margin:25px 0;'>"
                + "    <a href='" + resetLink + "' style='background:#0ea5e9; color:#fff; text-decoration:none; padding:12px 25px; border-radius:6px; font-weight:bold;'>Reset Password</a>"
                + "  </div>"
                + "  <p>If you did not request this, please ignore this email.</p>"
                + "</div>"
                + BRANDING_FOOTER
                + "</div>";

        sendHtmlEmail(toEmail, subject, content);
    }

    @Async
    public void sendWelcomeMail(String toEmail, String name) {
        String subject = "Welcome to DMERMS";
        String content = "<div style='font-family: Arial, sans-serif; max-width:600px; margin:0 auto; border:1px solid #e2e8f0; border-radius:8px;'>"
                + BRANDING_HEADER
                + "<div style='padding:30px; color:#334155;'>"
                + "  <h3 style='margin-top:0;'>Welcome, " + name + "!</h3>"
                + "  <p>Your account has been successfully created and activated.</p>"
                + "  <p>You can now log in to the DMERMS portal to access emergency management tools.</p>"
                + "</div>"
                + BRANDING_FOOTER
                + "</div>";

        sendHtmlEmail(toEmail, subject, content);
    }

    private void sendHtmlEmail(String to, String subject, String htmlContent) {
        try {
            log.info("Sending email to: {}", to);
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(SENDER);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlContent, true); // true indicates HTML
            
            mailSender.send(message);
            log.info("Email successfully sent.");
        } catch (Exception e) {
            log.error("Failed to send email to {}. Exception: ", to, e);
            throw new RuntimeException("Failed to send email. Please try again later.", e);
        }
    }
}
