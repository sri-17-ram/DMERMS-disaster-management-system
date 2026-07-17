package com.dmerms.service;

import com.dmerms.entity.*;
import com.dmerms.repository.*;
import com.itextpdf.text.*;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import com.itextpdf.text.Font;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.PrintWriter;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportExportService {

    private final UserRepository userRepository;
    private final DisasterRepository disasterRepository;
    private final SOSRepository sosRepository;
    private final ResourceRepository resourceRepository;
    private final SafeZoneRepository safeZoneRepository;
    private final RescueOperationRepository operationRepository;

    public byte[] generatePdfReport() throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4);
        PdfWriter.getInstance(document, baos);
        document.open();

        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, BaseColor.DARK_GRAY);
        Paragraph title = new Paragraph("DMERMS - Advanced Analytics Report", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);
        document.add(Chunk.NEWLINE);

        Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 12, BaseColor.BLACK);
        document.add(new Paragraph("Generation Date: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")), bodyFont));
        document.add(Chunk.NEWLINE);

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);
        addTableRow(table, "Total Users", String.valueOf(userRepository.count()));
        addTableRow(table, "Total Disasters", String.valueOf(disasterRepository.count()));
        addTableRow(table, "Active Disasters", String.valueOf(disasterRepository.countByStatus(Disaster.Status.ACTIVE)));
        addTableRow(table, "Closed Disasters", String.valueOf(disasterRepository.countByStatus(Disaster.Status.CLOSED)));
        addTableRow(table, "Total SOS Requests", String.valueOf(sosRepository.count()));
        addTableRow(table, "Total Resources", String.valueOf(resourceRepository.count()));
        addTableRow(table, "Total Shelters (Safe Zones)", String.valueOf(safeZoneRepository.count()));
        addTableRow(table, "Total Operations", String.valueOf(operationRepository.count()));
        
        document.add(table);
        document.close();
        return baos.toByteArray();
    }

    private void addTableRow(PdfPTable table, String key, String value) {
        table.addCell(new Phrase(key, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12)));
        table.addCell(new Phrase(value, FontFactory.getFont(FontFactory.HELVETICA, 12)));
    }

    public byte[] generateExcelReport() throws IOException {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Sheet dashboardSheet = workbook.createSheet("Dashboard");
            Row row0 = dashboardSheet.createRow(0);
            row0.createCell(0).setCellValue("Metric");
            row0.createCell(1).setCellValue("Value");

            dashboardSheet.createRow(1).createCell(0).setCellValue("Total Users");
            dashboardSheet.getRow(1).createCell(1).setCellValue(userRepository.count());

            dashboardSheet.createRow(2).createCell(0).setCellValue("Total Disasters");
            dashboardSheet.getRow(2).createCell(1).setCellValue(disasterRepository.count());

            dashboardSheet.createRow(3).createCell(0).setCellValue("Active Disasters");
            dashboardSheet.getRow(3).createCell(1).setCellValue(disasterRepository.countByStatus(Disaster.Status.ACTIVE));

            dashboardSheet.createRow(4).createCell(0).setCellValue("Total SOS");
            dashboardSheet.getRow(4).createCell(1).setCellValue(sosRepository.count());

            Sheet disasterSheet = workbook.createSheet("Disasters");
            Row dHeader = disasterSheet.createRow(0);
            dHeader.createCell(0).setCellValue("ID");
            dHeader.createCell(1).setCellValue("Title");
            dHeader.createCell(2).setCellValue("Status");
            dHeader.createCell(3).setCellValue("Location");

            List<Disaster> disasters = disasterRepository.findAll();
            int r = 1;
            for (Disaster d : disasters) {
                Row row = disasterSheet.createRow(r++);
                row.createCell(0).setCellValue(d.getId());
                row.createCell(1).setCellValue(d.getTitle());
                row.createCell(2).setCellValue(d.getStatus().name());
                row.createCell(3).setCellValue(d.getLocation());
            }

            workbook.write(baos);
            return baos.toByteArray();
        }
    }

    public byte[] generateCsvReport() {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        try (PrintWriter writer = new PrintWriter(baos)) {
            writer.println("Metric,Value");
            writer.println("Total Users," + userRepository.count());
            writer.println("Total Disasters," + disasterRepository.count());
            writer.println("Active Disasters," + disasterRepository.countByStatus(Disaster.Status.ACTIVE));
            writer.println("Closed Disasters," + disasterRepository.countByStatus(Disaster.Status.CLOSED));
            writer.println("Total SOS Requests," + sosRepository.count());
            writer.println("Total Resources," + resourceRepository.count());
            writer.println("Total Shelters (Safe Zones)," + safeZoneRepository.count());
            writer.println("Total Operations," + operationRepository.count());
        }
        return baos.toByteArray();
    }
}
