package com.dmerms.controller;

import com.dmerms.service.ReportExportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/reports/export")
@RequiredArgsConstructor
@PreAuthorize("isAuthenticated()")
public class ReportExportController {

    private final ReportExportService reportExportService;

    @GetMapping("/pdf")
    public ResponseEntity<byte[]> exportPdf() throws Exception {
        byte[] data = reportExportService.generatePdfReport();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=DMERMS_Report.pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
    }

    @GetMapping("/excel")
    public ResponseEntity<byte[]> exportExcel() throws Exception {
        byte[] data = reportExportService.generateExcelReport();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=DMERMS_Report.xlsx")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(data);
    }

    @GetMapping("/csv")
    public ResponseEntity<byte[]> exportCsv() throws Exception {
        byte[] data = reportExportService.generateCsvReport();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=DMERMS_Report.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(data);
    }
}
