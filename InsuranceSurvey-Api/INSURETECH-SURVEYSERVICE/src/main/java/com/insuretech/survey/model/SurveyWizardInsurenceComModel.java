package com.insuretech.survey.model;

import com.insuretech.survey.entity.DriverParticularsDetails;
import com.insuretech.survey.entity.LossDetails;
import com.insuretech.survey.entity.PolicyDetails;
import com.insuretech.survey.entity.VehicleDetails;

import lombok.Data;

@Data
public class SurveyWizardInsurenceComModel {

	VehicleDetails vehicleDetails;
	PolicyDetails policyDetails;
	LossDetails lossDetails;
	DriverParticularsDetails driverParticularsDetails;
	
}
