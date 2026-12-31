package com.hospital.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

@Service
public class WhatsAppNotificationService {

    private static final Logger log = LoggerFactory.getLogger(WhatsAppNotificationService.class);
    @Value("${whatsapp.enabled:false}")
    private boolean enabled;

    @Value("${whatsapp.graph-api-version:v23.0}")
    private String graphApiVersion;

    @Value("${whatsapp.phone-number-id:}")
    private String phoneNumberId;

    @Value("${whatsapp.access-token:}")
    private String accessToken;

    @Value("${whatsapp.template-name:doctor_appointment_approval}")
    private String templateName;

    @Value("${whatsapp.template-language:en}")
    private String templateLanguage;

    @Value("${app.frontend-base-url:http://localhost:5173}")
    private String frontendBaseUrl;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    public String sendAppointmentApproval(String doctorPhone, String doctorName,
                                          String patientName, String dateTime, String approvalUrl) {

        if (!enabled || phoneNumberId.isBlank() || accessToken.isBlank()) {
            log.warn("WhatsApp is not configured. Appointment approval link was not sent.");
            return "NOT_CONFIGURED";
        }

        String recipient = normalizePhone(doctorPhone);
        if (recipient == null) {
            log.warn("Doctor {} has no valid WhatsApp phone number.", doctorName);
            return "INVALID_PHONE";
        }

        // The approved template has three BODY placeholders and one dynamic
        // URL button whose configured URL ends with /doctor/appointment-response/.
        String tokenSuffix = approvalUrl.substring(approvalUrl.lastIndexOf('/') + 1);
        String body = """
                {
                  "messaging_product":"whatsapp",
                  "recipient_type":"individual",
                  "to":"%s",
                  "type":"template",
                  "template":{
                    "name":"%s",
                    "language":{"code":"%s"},
                    "components":[
                      {
                        "type":"body",
                        "parameters":[
                          {"type":"text","text":"%s"},
                          {"type":"text","text":"%s"},
                          {"type":"text","text":"%s"}
                        ]
                      },
                      {
                        "type":"button",
                        "sub_type":"url",
                        "index":"0",
                        "parameters":[{"type":"text","text":"%s"}]
                      }
                    ]
                  }
                }
                """.formatted(json(recipient), json(templateName), json(templateLanguage),
                json(doctorName), json(patientName), json(dateTime), json(tokenSuffix));

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://graph.facebook.com/" + graphApiVersion
                            + "/" + phoneNumberId + "/messages"))
                    .header("Authorization", "Bearer " + accessToken)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                log.info("WhatsApp appointment approval message sent to doctor {}.", doctorName);
                return "SUBMITTED";
            }

            log.error("WhatsApp API returned HTTP {}: {}",
                    response.statusCode(), response.body());
            return "FAILED";

        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            log.error("WhatsApp message sending was interrupted.", ex);
            return "FAILED";
        } catch (Exception ex) {
            log.error("Unable to send WhatsApp appointment approval message.", ex);
            return "FAILED";
        }
    }

    private String normalizePhone(String phone) {
        if (phone == null || phone.isBlank()) return null;
        String digits = phone.replaceAll("\\D", "");
        if (digits.startsWith("0")) digits = digits.substring(1);
        if (digits.length() == 10) digits = "91" + digits;
        return digits.length() >= 11 && digits.length() <= 15 ? digits : null;
    }

    private String json(String value) {
        if (value == null) return "";
        return value.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r");
    }

    public String createApprovalUrl(String rawToken) {
        return frontendBaseUrl.replaceAll("/+$", "")
                + "/doctor/appointment-response/" + rawToken;
    }
}
