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
    private final IncidentReportRepository incidentReportRepository;

    public byte[] generatePdfReport() throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4.rotate()); // Landscape for wide tables
        PdfWriter.getInstance(document, baos);
        document.open();

        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, BaseColor.DARK_GRAY);
        Paragraph title = new Paragraph("DMERMS - Incident & System Analytics Report", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);
        document.add(Chunk.NEWLINE);

        Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 10, BaseColor.BLACK);
        document.add(new Paragraph("Generation Date: " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")), bodyFont));
        document.add(Chunk.NEWLINE);

        // System Metrics Summary
        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);
        addTableRow(table, "Total Users", String.valueOf(userRepository.count()));
        addTableRow(table, "Total Disasters", String.valueOf(disasterRepository.count()));
        addTableRow(table, "Active Disasters", String.valueOf(disasterRepository.countByStatus(Disaster.Status.ACTIVE)));
        addTableRow(table, "Total Incident Reports", String.valueOf(incidentReportRepository.count()));
        addTableRow(table, "Total SOS Requests", String.valueOf(sosRepository.count()));
        addTableRow(table, "Total Resources", String.valueOf(resourceRepository.count()));
        addTableRow(table, "Total Shelters (Safe Zones)", String.valueOf(safeZoneRepository.count()));
        addTableRow(table, "Total Operations", String.valueOf(operationRepository.count()));
        
        document.add(table);
        document.add(Chunk.NEWLINE);

        // Incident Reports Section
        Paragraph reportSectionTitle = new Paragraph("Incident Reports Log", FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, BaseColor.BLACK));
        document.add(reportSectionTitle);
        document.add(Chunk.NEWLINE);

        PdfPTable reportTable = new PdfPTable(7);
        reportTable.setWidthPercentage(100);
        reportTable.setWidths(new float[]{1, 3, 5, 3, 3, 2, 3});
        
        String[] headers = {"ID", "Disaster", "Description", "Reporter", "GPS", "Verified", "Reported At"};
        for (String header : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(header, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, BaseColor.WHITE)));
            cell.setBackgroundColor(BaseColor.DARK_GRAY);
            cell.setPadding(5);
            reportTable.addCell(cell);
        }

        List<IncidentReport> reports = incidentReportRepository.findAll();
        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
        for (IncidentReport r : reports) {
            reportTable.addCell(new Phrase(String.valueOf(r.getId()), bodyFont));
            reportTable.addCell(new Phrase(r.getDisaster() != null ? r.getDisaster().getTitle() : "N/A", bodyFont));
            reportTable.addCell(new Phrase(r.getDescription() != null ? r.getDescription() : "", bodyFont));
            reportTable.addCell(new Phrase(r.getReportedBy() != null ? r.getReportedBy().getName() : "Anonymous", bodyFont));
            
            String gps = (r.getLatitude() != null && r.getLongitude() != null) 
                ? String.format("%.4f, %.4f", r.getLatitude(), r.getLongitude()) : "N/A";
            reportTable.addCell(new Phrase(gps, bodyFont));
            
            reportTable.addCell(new Phrase(Boolean.TRUE.equals(r.getVerified()) ? "YES" : "NO", bodyFont));
            reportTable.addCell(new Phrase(r.getReportedAt() != null ? r.getReportedAt().format(dtf) : "N/A", bodyFont));
        }

        document.add(reportTable);
        document.close();
        return baos.toByteArray();
    }

    private void addTableRow(PdfPTable table, String key, String value) {
        table.addCell(new Phrase(key, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10)));
        table.addCell(new Phrase(value, FontFactory.getFont(FontFactory.HELVETICA, 10)));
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

            dashboardSheet.createRow(4).createCell(0).setCellValue("Total Incident Reports");
            dashboardSheet.getRow(4).createCell(1).setCellValue(incidentReportRepository.count());

            dashboardSheet.createRow(5).createCell(0).setCellValue("Total SOS");
            dashboardSheet.getRow(5).createCell(1).setCellValue(sosRepository.count());

            // Incident Reports Sheet
            Sheet incidentSheet = workbook.createSheet("Incident Reports");
            Row iHeader = incidentSheet.createRow(0);
            iHeader.createCell(0).setCellValue("ID");
            iHeader.createCell(1).setCellValue("Disaster Title");
            iHeader.createCell(2).setCellValue("Description");
            iHeader.createCell(3).setCellValue("Reporter Name");
            iHeader.createCell(4).setCellValue("Latitude");
            iHeader.createCell(5).setCellValue("Longitude");
            iHeader.createCell(6).setCellValue("Verified");
            iHeader.createCell(7).setCellValue("Reported At");

            List<IncidentReport> incidentReports = incidentReportRepository.findAll();
            int rInc = 1;
            DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
            for (IncidentReport r : incidentReports) {
                Row row = incidentSheet.createRow(rInc++);
                row.createCell(0).setCellValue(r.getId());
                row.createCell(1).setCellValue(r.getDisaster() != null ? r.getDisaster().getTitle() : "N/A");
                row.createCell(2).setCellValue(r.getDescription() != null ? r.getDescription() : "");
                row.createCell(3).setCellValue(r.getReportedBy() != null ? r.getReportedBy().getName() : "Anonymous");
                row.createCell(4).setCellValue(r.getLatitude() != null ? r.getLatitude() : 0.0);
                row.createCell(5).setCellValue(r.getLongitude() != null ? r.getLongitude() : 0.0);
                row.createCell(6).setCellValue(Boolean.TRUE.equals(r.getVerified()) ? "YES" : "NO");
                row.createCell(7).setCellValue(r.getReportedAt() != null ? r.getReportedAt().format(dtf) : "N/A");
            }

            // Disasters Sheet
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
            writer.println("Total Incident Reports," + incidentReportRepository.count());
            writer.println("Total SOS Requests," + sosRepository.count());
            writer.println("Total Resources," + resourceRepository.count());
            writer.println("Total Shelters (Safe Zones)," + safeZoneRepository.count());
            writer.println("Total Operations," + operationRepository.count());
            writer.println();
            writer.println("INCIDENT REPORTS LOG");
            writer.println("ID,Disaster,Description,Reporter,Latitude,Longitude,Verified,ReportedAt");
            
            List<IncidentReport> reports = incidentReportRepository.findAll();
            DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
            for (IncidentReport r : reports) {
                String desc = r.getDescription() != null ? "\"" + r.getDescription().replace("\"", "\"\"") + "\"" : "\"\"";
                String disasterStr = r.getDisaster() != null ? "\"" + r.getDisaster().getTitle().replace("\"", "\"\"") + "\"" : "\"\"";
                String reporterStr = r.getReportedBy() != null ? "\"" + r.getReportedBy().getName().replace("\"", "\"\"") + "\"" : "\"Anonymous\"";
                String dateStr = r.getReportedAt() != null ? r.getReportedAt().format(dtf) : "";
                writer.println(String.format("%d,%s,%s,%s,%s,%s,%s,%s",
                        r.getId(),
                        disasterStr,
                        desc,
                        reporterStr,
                        r.getLatitude() != null ? r.getLatitude() : "",
                        r.getLongitude() != null ? r.getLongitude() : "",
                        Boolean.TRUE.equals(r.getVerified()) ? "YES" : "NO",
                        dateStr
                ));
            }
        }
        return baos.toByteArray();
    }
}
