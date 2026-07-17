package com.dmerms.service;

import com.dmerms.entity.Disaster;
import com.dmerms.entity.RescueOperation;
import com.dmerms.repository.RescueOperationRepository;
import com.itextpdf.text.*;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PdfExportService {

    private final DisasterService disasterService;
    private final RescueOperationRepository operationRepository;

    public byte[] generateDisasterReport(Long disasterId) throws Exception {
        Disaster disaster = disasterService.getById(disasterId);
        List<RescueOperation> operations = operationRepository.findByDisasterId(disasterId);

        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4);
        PdfWriter.getInstance(document, baos);
        document.open();

        // Title
        Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 20, BaseColor.DARK_GRAY);
        Paragraph title = new Paragraph("DMERMS - Disaster Report", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        document.add(title);
        document.add(Chunk.NEWLINE);

        // Disaster Info
        Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 14, BaseColor.RED);
        Font bodyFont = FontFactory.getFont(FontFactory.HELVETICA, 11, BaseColor.BLACK);
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

        document.add(new Paragraph("Disaster Details", headerFont));
        document.add(Chunk.NEWLINE);

        PdfPTable table = new PdfPTable(2);
        table.setWidthPercentage(100);
        addTableRow(table, "Title", disaster.getTitle(), bodyFont);
        addTableRow(table, "Type", disaster.getType().name(), bodyFont);
        addTableRow(table, "Severity", disaster.getPriority().name(), bodyFont);
        addTableRow(table, "Status", disaster.getStatus().name(), bodyFont);
        addTableRow(table, "Location", disaster.getLocation(), bodyFont);
        addTableRow(table, "Latitude", String.valueOf(disaster.getLatitude()), bodyFont);
        addTableRow(table, "Longitude", String.valueOf(disaster.getLongitude()), bodyFont);
        addTableRow(table, "Description", disaster.getDescription(), bodyFont);
        addTableRow(table, "Reported At", disaster.getCreatedAt().format(fmt), bodyFont);
        document.add(table);
        document.add(Chunk.NEWLINE);

        // Operations
        document.add(new Paragraph("Rescue Operations", headerFont));
        document.add(Chunk.NEWLINE);

        PdfPTable opTable = new PdfPTable(5);
        opTable.setWidthPercentage(100);
        String[] headers = {"Operation", "Team", "Status", "Rescued", "Fatalities"};
        for (String h : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(h, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10)));
            cell.setBackgroundColor(BaseColor.LIGHT_GRAY);
            opTable.addCell(cell);
        }
        for (RescueOperation op : operations) {
            opTable.addCell(op.getOperationName());
            opTable.addCell(op.getTeam().getTeamName());
            opTable.addCell(op.getStatus().name());
            opTable.addCell(String.valueOf(op.getSurvivorsRescued()));
            opTable.addCell(String.valueOf(op.getFatalities()));
        }
        document.add(opTable);
        document.close();

        return baos.toByteArray();
    }

    private void addTableRow(PdfPTable table, String key, String value, Font font) {
        table.addCell(new Phrase(key, FontFactory.getFont(FontFactory.HELVETICA_BOLD, 11)));
        table.addCell(new Phrase(value != null ? value : "N/A", font));
    }
}
