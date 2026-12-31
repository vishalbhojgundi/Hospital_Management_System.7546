
package com.hospital.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailNotificationService {

    private static final Logger log =
            LoggerFactory.getLogger(EmailNotificationService.class);

    private final JavaMailSender mailSender;

    @Value("${app.mail.from}")
    private String fromEmail;

    @Value("${app.frontend-base-url:http://localhost:5173}")
    private String frontendBaseUrl;

    public EmailNotificationService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public String sendAppointmentApproval(
            String doctorEmail,
            String doctorName,
            String patientName,
            String dateTime,
            String approvalUrl) {

        if (doctorEmail == null || doctorEmail.isBlank()) {
            log.warn("Doctor {} has no registered email address.", doctorName);
            return "INVALID_EMAIL";
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();

            message.setFrom(fromEmail);
            message.setTo(doctorEmail);
            message.setSubject("New Appointment Approval Request - Hospital Management System");

            message.setText(
                    "Hello Dr. " + doctorName + ",\n\n"
                            + "You have received a new appointment request.\n\n"
                            + "Patient: " + patientName + "\n"
                            + "Appointment Date and Time: " + dateTime + "\n\n"
                            + "Please review the appointment and choose your decision "
                            + "using the link below:\n\n"
                            + approvalUrl + "\n\n"
                            + "You can approve or reject this appointment using the link.\n"
                            + "This link is valid for 48 hours and can only be used once.\n\n"
                            + "Regards,\n"
                            + "Hospital Management System"
            );

            mailSender.send(message);

            log.info("Appointment approval email sent to doctor {}.", doctorName);

            return "SENT";

        } catch (Exception ex) {
            log.error("Unable to send appointment approval email to {}.",
                    doctorEmail, ex);

            return "FAILED";
        }
    }

    public String createApprovalUrl(String rawToken) {
        return frontendBaseUrl.replaceAll("/+$", "")
                + "/doctor/appointment-response/" + rawToken;
    }
}
