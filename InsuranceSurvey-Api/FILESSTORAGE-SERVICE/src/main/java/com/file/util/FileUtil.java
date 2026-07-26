package com.file.util;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.List;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

import technology.tabula.ObjectExtractor;
import technology.tabula.Page;
import technology.tabula.PageIterator;
import technology.tabula.RectangularTextContainer;
import technology.tabula.Table;
import technology.tabula.extractors.SpreadsheetExtractionAlgorithm;

public class FileUtil {
	
	public static byte[] convertWithTabula(InputStream pdfStream) throws Exception {
	    try (PDDocument document = Loader.loadPDF(pdfStream.readAllBytes());
	         Workbook workbook = new XSSFWorkbook()) {
	        
	        ObjectExtractor oe = new ObjectExtractor(document);
	        SpreadsheetExtractionAlgorithm sea = new SpreadsheetExtractionAlgorithm(); 
	        
	        Sheet excelSheet = workbook.createSheet("Extracted");
	        int excelRowNum = 0;

	        // Iterate through pages
	        PageIterator it = oe.extract();
	        while (it.hasNext()) {
	            Page page = it.next();
	            List<Table> tables = sea.extract(page); // Automatically detects tables
	            
	            for (Table table : tables) {
	                for (List<RectangularTextContainer> row : table.getRows()) {
	                    Row excelRow = excelSheet.createRow(excelRowNum++);
	                    for (int i = 0; i < row.size(); i++) {
	                        excelRow.createCell(i).setCellValue(row.get(i).getText());
	                    }
	                }
	            }
	        }
	        // ... write to ByteArrayOutputStream as before
	      //  writeToExcel(excelSheet, excelRowNum, null);
	        ByteArrayOutputStream out = new ByteArrayOutputStream();
	        workbook.write(out);
			return out.toByteArray();
	      
	    }
	}
	
}
