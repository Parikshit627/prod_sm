package com.file.model;

import lombok.Data;

@Data
public class ApacheModel {
   private String uuid;
   private String fileName;
   private String base64Data;
   private String message;
   private Object httpStatus;
}
