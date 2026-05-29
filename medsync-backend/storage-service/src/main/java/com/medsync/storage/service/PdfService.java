package com.medsync.storage.service;

import com.medsync.storage.entity.DischargeSummary;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationContext;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import org.xhtmlrenderer.pdf.ITextRenderer;

import java.io.ByteArrayOutputStream;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
@Slf4j
public class PdfService {

    private final TemplateEngine templateEngine;
    private final ApplicationContext applicationContext;

    public byte[] generatePdf(DischargeSummary summary) {
        try {
            Context context = new Context();
            context.setVariable("summary", summary);
            context.setVariable("generatedDate", LocalDate.now().toString());
            context.setVariable("refNumber", "DS-" + LocalDate.now().getYear() + "-" + summary.getPatientCode());

            String html = templateEngine.process("discharge-summary", context);

            ITextRenderer renderer = new ITextRenderer();
            renderer.setDocumentFromString(html);
            renderer.layout();

            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            renderer.createPDF(baos);

            log.info("PDF generated for patient: {}", summary.getPatientCode());
            return baos.toByteArray();

        } catch (Exception e) {
            log.error("Failed to generate PDF for patient: {}", summary.getPatientCode(), e);
            throw new RuntimeException("Failed to generate PDF for patient: " + summary.getPatientCode(), e);
        }
    }
}
