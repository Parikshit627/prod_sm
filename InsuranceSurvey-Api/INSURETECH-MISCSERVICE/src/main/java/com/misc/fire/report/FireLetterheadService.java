package com.misc.fire.report;

import java.io.ByteArrayOutputStream;
import java.util.Base64;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import com.misc.fire.entity.CompanyRegistered;

@Service
public class FireLetterheadService {

    @Value("${fire.report.letterhead.name:G R INSURANCE}")
    private String fallbackName;

    @Value("${fire.report.letterhead.subtitle:SURVEYORS & LOSS ASSESSORS PVT. LTD.}")
    private String fallbackSubtitle;

    @Value("${fire.report.letterhead.services:Motor | Marine Cargo | Engg | Fire | Misc}")
    private String fallbackServices;

    @Value("${fire.report.letterhead.license:IRDA/CORP/SLA-200092}")
    private String fallbackLicense;

    @Value("${fire.report.letterhead.validity:22/02/2028}")
    private String fallbackValidity;

    @Value("${fire.report.letterhead.address:Regd. Indravati Colony Off Canal Link Road, Raja Talab Raipur, CT-492001}")
    private String fallbackAddress;

    @Value("${fire.report.letterhead.mobile:9977106662 / 8269837359}")
    private String fallbackMobile;

    @Value("${fire.report.letterhead.email:grinsurancesurveyors@gmail.com}")
    private String fallbackEmail;

    @Value("${fire.report.verification-url:}")
    private String verificationUrl;

    public String companyName(CompanyRegistered company) {
        return value(company != null ? company.getFullName() : null, fallbackName);
    }

    public String companySubtitle() {
        return fallbackSubtitle;
    }

    public String services() {
        return fallbackServices;
    }

    public String licenseLine(CompanyRegistered company) {
        String license = value(company != null ? company.getLicenseNumber() : null, fallbackLicense);
        String validity = company != null && company.getLicenseValidity() != null
                ? new java.text.SimpleDateFormat("dd/MM/yyyy").format(company.getLicenseValidity())
                : fallbackValidity;
        return license + (validity != null && !validity.isBlank() ? "    Validity: " + validity : "");
    }

    public String addressLine(CompanyRegistered company) {
        if (company == null) {
            return fallbackAddress;
        }
        StringBuilder address = new StringBuilder();
        append(address, company.getLandMark(), ", ");
        append(address, company.getLocation(), ", ");
        append(address, company.getDistrict(), ", ");
        append(address, company.getState(), " - ");
        append(address, company.getPinCode() != null ? String.valueOf(company.getPinCode()) : null, "");
        String built = address.toString().trim();
        return built.isBlank() ? fallbackAddress : built;
    }

    public String phoneLine(CompanyRegistered company) {
        return value(company != null && company.getPhoneNo() != null
                ? String.valueOf(company.getPhoneNo()) : null, fallbackMobile);
    }

    public String emailLine(CompanyRegistered company) {
        return value(company != null ? company.getEmailId() : null, fallbackEmail);
    }

    public String qrDataUri(String referenceNo, String claimNo) {
        String payload;
        if (verificationUrl != null && !verificationUrl.isBlank()) {
            payload = verificationUrl + "?ref=" + safe(referenceNo) + "&claim=" + safe(claimNo);
        } else {
            payload = "BEGIN:VCARD\nVERSION:3.0\nORG:G R Insurance Surveyors & Loss Assessors Pvt. Ltd.\n"
                    + "TEL:9977106662\nEMAIL:grinsurancesurveyors@gmail.com\nEND:VCARD";
        }
        try {
            QRCodeWriter writer = new QRCodeWriter();
            java.util.Map<EncodeHintType, Object> hints = new java.util.EnumMap<>(EncodeHintType.class);
            hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M);
            hints.put(EncodeHintType.MARGIN, 1);
            BitMatrix matrix = writer.encode(payload, BarcodeFormat.QR_CODE, 240, 240, hints);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(matrix, "PNG", out);
            return "data:image/png;base64," + Base64.getEncoder().encodeToString(out.toByteArray());
        } catch (Exception e) {
            return "";
        }
    }

    private String value(String candidate, String fallback) {
        return candidate != null && !candidate.isBlank() ? candidate : fallback;
    }

    private void append(StringBuilder builder, String value, String suffix) {
        if (value != null && !value.isBlank()) {
            builder.append(value).append(suffix);
        }
    }

    private String safe(String value) {
        return value == null ? "" : value.replace(" ", "%20");
    }
}


