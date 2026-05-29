package com.medsync.storage.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

@Service
@Slf4j
public class StorageService {

    @Value("${storage.upload-dir}")
    private String uploadDir;

    @Value("${storage.base-url}")
    private String baseUrl;

    public String savePdf(byte[] pdfBytes, String fileName) {
        try {
            Path uploadPath = Paths.get(uploadDir);
            Files.createDirectories(uploadPath);

            Path filePath = uploadPath.resolve(fileName);
            Files.write(filePath, pdfBytes);

            String url = baseUrl + "/discharge/download/" + fileName;
            log.info("PDF saved to: {}", filePath);
            return url;

        } catch (IOException e) {
            log.error("Failed to save PDF: {}", fileName, e);
            throw new RuntimeException("Failed to save PDF: " + fileName, e);
        }
    }

    public byte[] loadPdf(String fileName) {
        try {
            Path filePath = Paths.get(uploadDir).resolve(fileName);

            if (!Files.exists(filePath)) {
                throw new RuntimeException("PDF not found: " + fileName);
            }

            return Files.readAllBytes(filePath);

        } catch (RuntimeException e) {
            throw e;
        } catch (IOException e) {
            log.error("Failed to load PDF: {}", fileName, e);
            throw new RuntimeException("Failed to load PDF: " + fileName, e);
        }
    }
}
