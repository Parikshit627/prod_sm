package com.insuretech.survey.model;

import lombok.Data;
import java.sql.Timestamp;
import com.fasterxml.jackson.annotation.JsonFormat;

@Data
public class CattleLivestockDetailModel {

	private String healthCertificateDate;
	private String healthCertificateNo;
	private String valueInHealthCertificate;
	private String treatmentByDoctor;
	private String diseaseStartOn;
	private String treatmentDetails;
	private String postMortemHeldBy;

	// ✅ JSON string → Timestamp auto convert hoga
	// @JsonFormat(pattern = "dd/MM/yyyy 'at' hh:mm a")
	private String dateTimeDeath;

	// ❌ JsonFormat hata diya (String hi rahega)
	private String postMortemHeld;

	private String identificationTagNo;
	private String identificationTagIntact;
	private String breed;
	private String age;
	private String colour;
	private String horns;
	private String marks;
	private String condition;
	private String maltster;
	private String milk2MonthBefore;
	private String milkAtDeath;
	private String valuationByDoctor;
	private String marketValueAtLoss;
	private String disposalMethod;
	private String causeOfLossByDoctor;

//	-- parikshit chnage 12-01-2026 -- start

	private String doctorName;

	private String postMortemDoctorName;

//	-- parikshit chnage 12-01-2026 -- end

	private MetaDataModel metaData;
}
