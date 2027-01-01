package com.misc.fire.report;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

import org.apache.pdfbox.io.MemoryUsageSetting;
import org.apache.pdfbox.multipdf.PDFMergerUtility;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.util.Matrix;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import com.microsoft.playwright.Browser;
import com.microsoft.playwright.BrowserType;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.Playwright;
import com.microsoft.playwright.options.Margin;
import com.microsoft.playwright.options.WaitUntilState;

@Component
public class FireReportPdfRenderer {

    private static final Logger log = LoggerFactory.getLogger(FireReportPdfRenderer.class);

    public PdfSession openSession() {
        return new PdfSession();
    }

    public class PdfSession implements AutoCloseable {
        private final Playwright playwright;
        private final Browser browser;

        PdfSession() {
            playwright = Playwright.create();
            browser = playwright.chromium().launch(
                    new BrowserType.LaunchOptions().setHeadless(true));
        }

        public byte[] render(String html) {
            Page page = browser.newPage();
            try {
                page.setContent(html, new Page.SetContentOptions()
                        .setWaitUntil(WaitUntilState.NETWORKIDLE));
                page.evaluate("() => document.fonts && document.fonts.ready");
                page.evaluate("() => Promise.all(Array.from(document.images)"
                        + ".filter(img => !img.complete)"
                        + ".map(img => new Promise(resolve => { img.onload = img.onerror = resolve; })))");
                Page.PdfOptions options = new Page.PdfOptions();
                options.setFormat("A4");
                options.setPrintBackground(true);
                options.setScale(1.0);
                options.setMargin(new Margin().setTop("0").setBottom("0").setLeft("0").setRight("0"));
                return page.pdf(options);
            } finally {
                page.close();
            }
        }

        @Override
        public void close() {
            try {
                browser.close();
            } catch (Exception ignored) {
            }
            try {
                playwright.close();
            } catch (Exception ignored) {
            }
        }
    }

    public int countPages(byte[] pdf) {
        try (PDDocument document = PDDocument.load(pdf)) {
            return document.getNumberOfPages();
        } catch (IOException e) {
            log.warn("Unable to count PDF pages: {}", e.getMessage());
            return 1;
        }
    }

    public byte[] merge(List<byte[]> parts) throws IOException {
        PDFMergerUtility merger = new PDFMergerUtility();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        merger.setDestinationStream(out);
        for (byte[] part : parts) {
            if (part != null && part.length > 0) {
                merger.addSource(new ByteArrayInputStream(part));
            }
        }
        merger.mergeDocuments(MemoryUsageSetting.setupMainMemoryOnly());
        return out.toByteArray();
    }

    public byte[] stampFooter(byte[] pdf, String referenceNo, String claimNo,
                              String companyName, String preparedFor, boolean draft) throws IOException {
        try (PDDocument document = PDDocument.load(pdf)) {
            int total = document.getNumberOfPages();
            for (int i = 0; i < total; i++) {
                PDPage page = document.getPage(i);
                float width = page.getMediaBox().getWidth();
                try (PDPageContentStream content = new PDPageContentStream(
                        document, page, PDPageContentStream.AppendMode.APPEND, true, true)) {
                    content.setStrokingColor(0.72f, 0.72f, 0.72f);
                    content.setLineWidth(0.5f);
                    content.moveTo(42, 30);
                    content.lineTo(width - 42, 30);
                    content.stroke();

                    content.beginText();
                    content.setFont(PDType1Font.HELVETICA, 6.8f);
                    content.setNonStrokingColor(0.42f, 0.42f, 0.42f);
                    content.newLineAtOffset(42, 20);
                    content.showText(trim(companyName, 52));
                    content.endText();

                    content.beginText();
                    content.setFont(PDType1Font.HELVETICA, 6.8f);
                    content.setNonStrokingColor(0.42f, 0.42f, 0.42f);
                    content.newLineAtOffset(width / 2 - 78, 20);
                    content.showText("Ref: " + trim(referenceNo, 26) + " | Claim: " + trim(claimNo, 26));
                    content.endText();

                    content.beginText();
                    content.setFont(PDType1Font.HELVETICA, 6.8f);
                    content.setNonStrokingColor(0.42f, 0.42f, 0.42f);
                    content.newLineAtOffset(width - 108, 20);
                    content.showText("Page " + (i + 1) + " of " + total);
                    content.endText();

                    if (hasText(preparedFor)) {
                        content.beginText();
                        content.setFont(PDType1Font.HELVETICA_OBLIQUE, 6.2f);
                        content.setNonStrokingColor(0.55f, 0.55f, 0.55f);
                        content.newLineAtOffset(42, 12);
                        content.showText("Strictly Confidential - Prepared for " + trim(preparedFor, 80));
                        content.endText();
                    }

                    if (draft) {
                        content.saveGraphicsState();
                        content.setNonStrokingColor(0.82f, 0.82f, 0.82f);
                        content.beginText();
                        content.setFont(PDType1Font.HELVETICA_BOLD, 54f);
                        content.setTextMatrix(Matrix.getRotateInstance(Math.toRadians(38),
                                width / 2 - 120, page.getMediaBox().getHeight() / 2 - 30));
                        content.showText("DRAFT - FOR INTERNAL REVIEW ONLY");
                        content.endText();
                        content.restoreGraphicsState();
                    }
                }
            }
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            document.save(out);
            return out.toByteArray();
        }
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }

    private String trim(String value, int max) {
        if (value == null) return "";
        String clean = value.replaceAll("[\\r\\n]+", " ");
        return clean.length() <= max ? clean : clean.substring(0, max - 1) + "...";
    }
}

