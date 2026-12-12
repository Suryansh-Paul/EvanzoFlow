package com.evan.careerflow.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;

@Service
public class PdfTextExtractorService {

    public String extractText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded PDF file is empty");
        }
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            PDFTextStripper stripper = new PDFTextStripper();
            return cleanText(stripper.getText(document));
        } catch (IOException e) {
            throw new RuntimeException("Failed to extract text from uploaded PDF", e);
        }
    }

    public String extractTextFromPath(Path filePath) {
        try (PDDocument document = Loader.loadPDF(filePath.toFile())) {
            PDFTextStripper stripper = new PDFTextStripper();
            return cleanText(stripper.getText(document));
        } catch (IOException e) {
            throw new RuntimeException("Failed to extract text from PDF at: " + filePath, e);
        }
    }

    private String cleanText(String rawText) {
        if (rawText == null) {
            return "";
        }
        return rawText.replaceAll("\\r\\n|\\r", "\n")
                .replaceAll("\\n{3,}", "\n\n")
                .trim();
    }
}
