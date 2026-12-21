package com.insuretech.survey.helper;

import java.nio.charset.StandardCharsets;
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

                boolean isConclusion = (boolean) page.evaluate(
                        "() => { const t = document.body.innerText.toUpperCase(); return t.includes('OBSERVATIONS & NOTES') || t.includes('CONCLUDING REMARKS'); }")
                        || (filename != null && filename.toLowerCase().contains("conclusion"));
                
             
                log.info("PDF DEBUG -> Received Filename: " + filename);
                log.info("PDF DEBUG -> isPolicyReport evaluated as: " + isPolicyReport);
                log.info("PDF DEBUG -> isChecklist evaluated as: " + isChecklist);
                log.info("PDF DEBUG -> isConclusion evaluated as: " + isConclusion);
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
                        "   overflow-wrap: break-word !important; " +
                        "   word-wrap: break-word !important; " +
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
                if (isConclusion) {
                    options.setMargin(new Margin()
                            .setTop("12mm").setBottom("12mm")
                            .setLeft("12mm").setRight("12mm"));
                } else {
                    options.setMargin(new Margin().setTop("0").setBottom("0").setLeft("0").setRight("0"));
                }
                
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
}
