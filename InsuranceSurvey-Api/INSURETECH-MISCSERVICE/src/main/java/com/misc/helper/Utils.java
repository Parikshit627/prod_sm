package com.misc.helper;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import com.microsoft.playwright.Browser;
import com.microsoft.playwright.Page; 
import com.microsoft.playwright.Playwright;
import com.microsoft.playwright.options.Margin;
import com.microsoft.playwright.options.WaitUntilState;

@Component
public class Utils {
    
    Logger log = LoggerFactory.getLogger(Utils.class);

    public byte[] generatePdfFromHtml(MultipartFile htmlFile) {
        String methodName = "generatePdfFromHtml";
        byte[] pdfBytes = null;
        
        try {
            log.info("Request : converting html to pdf " + "  Method Name" + methodName + " Class : " + this.getClass());
            
            try (Playwright playwright = Playwright.create()) {
                
                String htmlContent = new String(htmlFile.getBytes(), StandardCharsets.UTF_8);

                Browser browser = playwright.chromium().launch();
                Page page = browser.newPage();

                page.setContent(htmlContent, new Page.SetContentOptions().setWaitUntil(WaitUntilState.NETWORKIDLE));

                String filename = htmlFile.getOriginalFilename();
                
                boolean isPolicyReport = (boolean) page.evaluate("() => document.body.innerText.toUpperCase().includes('INSURANCE POLICY PARTICULARS')") 
                                         || (filename != null && filename.toLowerCase().contains("policy"));
                                         
                boolean isChecklist = (boolean) page.evaluate("() => document.body.innerText.toUpperCase().includes('CATTLE-CLAIM CHECKLIST')") 
                                      || (filename != null && filename.toLowerCase().contains("check"));
                
             
                log.info("PDF DEBUG -> Received Filename: " + filename);
                log.info("PDF DEBUG -> isPolicyReport evaluated as: " + isPolicyReport);
                log.info("PDF DEBUG -> isChecklist evaluated as: " + isChecklist);
                log.info("PDF DEBUG -> HTML snippet (first 100 chars): " + 
                         (htmlContent.length() > 100 ? htmlContent.substring(0, 100) : htmlContent));
                
                String cssStyle = 
                        "@import url('https://fonts.googleapis.com/css2?family=Roboto+Condensed:wght@400;700&family=Noto+Color+Emoji&display=swap'); " +
                        "@media print { " +
                        "   html, body { " +
                        "       background: white !important; " +
                        "       width: 100% !important; " +
                        "       display: flex !important; " +             
                        "       justify-content: center !important; " +   
                        "       margin: 0 !important; " +
                        "       padding: 0 !important; " +
                        "   } " +
                        "   body > div { " +
                        "       margin: 0 auto !important; " +            
                        "       box-shadow: none !important; " +
                        "       border: none !important; " +
                        "   } " +
                        "   table td, table th { padding: 4px 6px !important; } " +
                        "} " +
                        "div, p, span, td, th, h1, h2, h3, h4, h5, h6, label, strong, b, i { " +
                        "   height: auto !important; " +
                        "   min-height: 0 !important; " +
                        "   overflow: visible !important; " +
                        "   line-height: 1.1 !important; " + 
                        "} " +
                        "body, div, p, span, h1, h2, h3, h4, td, th { " +
                        "   font-family: 'Roboto Condensed', 'Noto Color Emoji', 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif !important;" +
                        "}";

                
                if (isPolicyReport) {
                    cssStyle += " img, svg { max-height: 160px !important; object-fit: contain !important; } ";
                    cssStyle += " table td, table th { padding: 2px 4px !important; } "; 
                    cssStyle += " p, ul, li { margin-bottom: 2px !important; margin-top: 2px !important; } "; 
                }

                page.addStyleTag(new Page.AddStyleTagOptions().setContent(cssStyle));
                page.evaluate("document.fonts.ready");

                Page.PdfOptions options = new Page.PdfOptions();
                options.setFormat("A4");
                options.setPrintBackground(true);
                options.setMargin(new Margin().setTop("0").setBottom("0").setLeft("0").setRight("0"));
                
                if (isChecklist) {
                    options.setScale(0.96); 
                } else if (isPolicyReport) {
                    options.setScale(0.88); 
                } else {
                    options.setScale(1.0); 
                }
                
                pdfBytes = page.pdf(options);
                
                browser.close();
                
                log.info("Response : successfully converted html to pdf " + "  Method Name" + methodName + " Class : " + this.getClass());
            }
            
        } catch(Exception e) {
            log.error("Respond : An error occurred while converting html to pdf  " + e.getMessage(), "  Method Name" + methodName + " Class : " + this.getClass());
            e.printStackTrace();
        }
        return pdfBytes;
    }

    /**
     * Batch HTML -> PDF conversion using a single Chromium instance. This keeps
     * report generation fast (one browser launch for all pages of a run).
     */
    public List<byte[]> generatePdfFromHtmlBatch(List<String> htmlContents,
                                                 List<String> fileNames,
                                                 List<Boolean> landscapes) {
        List<byte[]> results = new ArrayList<>();
        if (htmlContents == null || htmlContents.isEmpty()) return results;
        try (Playwright playwright = Playwright.create()) {
            Browser browser = playwright.chromium().launch();
            try {
                for (int i = 0; i < htmlContents.size(); i++) {
                    String htmlContent = htmlContents.get(i);
                    String filename = fileNames != null && i < fileNames.size() ? fileNames.get(i) : "report.html";
                    boolean landscape = landscapes != null && i < landscapes.size()
                            && Boolean.TRUE.equals(landscapes.get(i));
                    Page page = browser.newPage();
                    try {
                        // Block external network resources (Google fonts etc.) for deterministic speed.
                        page.route("**/*", route -> {
                            String url = route.request().url();
                            if (url.startsWith("data:") || url.startsWith("http://localhost")
                                    || url.startsWith("http://127.0.0.1") || url.startsWith("file:")) {
                                route.resume();
                            } else {
                                route.abort();
                            }
                        });
                        page.setContent(htmlContent,
                                new Page.SetContentOptions().setWaitUntil(WaitUntilState.DOMCONTENTLOADED));
                        String upperText = (String) page.evaluate("() => document.body.innerText.toUpperCase()");
                        boolean isPolicyReport = upperText.contains("INSURANCE POLICY PARTICULARS")
                                || filename.toLowerCase().contains("policy");
                        boolean isChecklist = upperText.contains("CATTLE-CLAIM CHECKLIST")
                                || upperText.contains("FIRE-CLAIM CHECKLIST")
                                || filename.toLowerCase().contains("check");
                        String cssStyle =
                                "@media print { html, body { background: white !important; margin: 0 !important; padding: 0 !important; } "
                                + "table td, table th { padding: 4px 6px !important; } } "
                                + "div, p, span, td, th, h1, h2, h3, h4, h5, h6, label, strong, b, i { height: auto !important; min-height: 0 !important; overflow: visible !important; } "
                                + "body, div, p, span, h1, h2, h3, h4, td, th { font-family: 'Roboto Condensed', 'Segoe UI', sans-serif !important; }";
                        if (isPolicyReport) {
                            cssStyle += " img, svg { max-height: 160px !important; object-fit: contain !important; } "
                                    + " table td, table th { padding: 2px 4px !important; } "
                                    + " p, ul, li { margin-bottom: 2px !important; margin-top: 2px !important; } ";
                        }
                        page.addStyleTag(new Page.AddStyleTagOptions().setContent(cssStyle));
                        try {
                            page.evaluate("() => document.fonts && document.fonts.ready");
                        } catch (Exception ignored) {}
                        Page.PdfOptions options = new Page.PdfOptions();
                        options.setFormat("A4");
                        options.setLandscape(landscape);
                        options.setPrintBackground(true);
                        options.setMargin(new Margin().setTop("0").setBottom("0").setLeft("0").setRight("0"));
                        if (isChecklist) options.setScale(0.96);
                        else if (isPolicyReport) options.setScale(0.88);
                        else options.setScale(1.0);
                        results.add(page.pdf(options));
                    } finally {
                        try { page.close(); } catch (Exception ignored) {}
                    }
                }
            } finally {
                try { browser.close(); } catch (Exception ignored) {}
            }
        } catch (Exception e) {
            log.error("Batch HTML to PDF conversion failed: {}", e.getMessage(), e);
        }
        return results;
    }
}