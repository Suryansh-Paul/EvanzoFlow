package com.evan.careerflow.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.apache.poi.xwpf.extractor.XWPFWordExtractor;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;

@Service
public class PdfTextExtractorService {

    private final FileStorageService fileStorageService;

    public PdfTextExtractorService(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    public String extractText(MultipartFile file) {
        byte[] bytes = fileStorageService.validateAndReadResume(file);
        return extractTextFromBytes(bytes, file.getOriginalFilename());
    }

    public String extractTextFromBytes(byte[] bytes, String filename) {
        if (bytes == null || bytes.length == 0) {
            throw new IllegalArgumentException("Resume file is empty");
        }

        String cleanName = filename == null ? "" : filename.split("\\?")[0].toLowerCase();
        try {
            if (cleanName.endsWith(".pdf")) {
                try (PDDocument document = Loader.loadPDF(bytes)) {
                    return cleanText(new PDFTextStripper().getText(document));
                }
            } else if (cleanName.endsWith(".docx")) {
                try (InputStream is = new ByteArrayInputStream(bytes);
                     XWPFDocument doc = new XWPFDocument(is);
                     XWPFWordExtractor extractor = new XWPFWordExtractor(doc)) {
                    return cleanText(extractor.getText());
                }
            } else {
                throw new IllegalArgumentException("Unsupported file format. Please upload a PDF or DOCX file.");
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to extract text from resume", e);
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
