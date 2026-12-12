package com.evan.careerflow.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;

@Service
public class PdfTextExtractorService {

    public String extractText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded resume file is empty");
        }

        String filename = file.getOriginalFilename() != null
                ? file.getOriginalFilename().toLowerCase()
                : "";

        try {
            if (filename.endsWith(".pdf")) {
                try (PDDocument document = Loader.loadPDF(file.getBytes())) {
                    return cleanText(new PDFTextStripper().getText(document));
                }
            } else if (filename.endsWith(".docx")) {
                try (InputStream is = file.getInputStream();
                     XWPFDocument doc = new XWPFDocument(is);
                     XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) {
                    return cleanText(extractor.getText());
                }
            } else {
                throw new IllegalArgumentException("Unsupported file format. Please upload a PDF or DOCX file.");
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to extract text from uploaded resume", e);
        }
    }

    public String extractTextFromPath(Path filePath) {
        String filename = filePath.getFileName().toString().toLowerCase();
        try {
            if (filename.endsWith(".pdf")) {
                try (PDDocument document = Loader.loadPDF(filePath.toFile())) {
                    return cleanText(new PDFTextStripper().getText(document));
                }
            } else if (filename.endsWith(".docx")) {
                try (InputStream is = Files.newInputStream(filePath);
                     XWPFDocument doc = new XWPFDocument(is);
                     XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) {
                    return cleanText(extractor.getText());
                }
            } else {
                throw new IllegalArgumentException("Unsupported file format: " + filename);
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to extract text from resume at: " + filePath, e);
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