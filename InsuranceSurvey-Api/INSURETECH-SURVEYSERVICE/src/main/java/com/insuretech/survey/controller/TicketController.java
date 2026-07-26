package com.insuretech.survey.controller;

import java.util.HashMap;
import java.util.Map;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.insuretech.survey.constant.CommonConstants;
import com.insuretech.survey.model.CommonMailModel;
import com.insuretech.survey.model.ContactUsModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.model.SaveDefineDataDetailsModel;
import com.insuretech.survey.model.TicketModel;
import com.insuretech.survey.serviceImpl.EmailServiceImpl;
import com.insuretech.survey.serviceImpl.TicketServiceImpl;
import com.insuretech.survey.entity.ContactUs;


@RestController
@RequestMapping("/ticket")
public class TicketController {
	
	Logger log = LoggerFactory.getLogger(UserSurveyorController.class);
	@Autowired
	TicketServiceImpl ticketServiceImpl;
	@Autowired
    EmailServiceImpl emailServiceImpl;
	
	@Value("${TO_EMAIL_ID}")
	private String toEmail;
	
	@Value("${CC_EMAIL_ID}")
	private String ccEmail;
	
	@PostMapping("/saveTicket")
	public ResponseModel saveTicket(@RequestBody TicketModel ticketModel) {
		String methodName = "saveTicket";
		ResponseModel response=new ResponseModel(); 
		try {
			log.info("Request : saving ticket -- raised by userId : " + ticketModel.getUserId() + " title : " + ticketModel.getTitle() + "  Method Name"
					+ methodName + " Class : " + this.getClass());

			response= ticketServiceImpl.saveTicket(ticketModel);

		} catch (Exception e) {
			log.info("Respond :error occured while saving ticket -- raised by userId : " + ticketModel.getUserId() + " title : " + ticketModel.getTitle() + "  Method Name"
					+ methodName + " Class : " + this.getClass());
		}
		return response;
	}
	
	@PostMapping("/updateTicket")
	public ResponseModel updateTicket(@RequestBody TicketModel ticketModel) {
		String methodName = "updateTicket";
		ResponseModel response=new ResponseModel(); 
		try {
			log.info("Request : updating ticket -- raised by userId : " + ticketModel.getUserId() + " title : " + ticketModel.getTitle() + "  Method Name"
					+ methodName + " Class : " + this.getClass());

			response= ticketServiceImpl.updateTicket(ticketModel);

		} catch (Exception e) {
			log.info("Respond :error occured while updateing ticket -- raised by userId : " + ticketModel.getUserId() + " title : " + ticketModel.getTitle() + "  Method Name"
					+ methodName + " Class : " + this.getClass());
		}
		return response;
	}

	@PostMapping("/ContactUs")
public ResponseModel ContactUs(@RequestBody ContactUsModel contactUsModel) {

    String methodName = "Contact-us";
    ResponseModel response = new ResponseModel();

    try {

        log.info("Request : saving contactUS -- raised by user : "
                + contactUsModel.getUserEmail()
                + " Subject : "
                + contactUsModel.getSubject()
                + " Method Name " + methodName);

        // 1️⃣ Save Contact Us Data
        response = ticketServiceImpl.ContactUs(contactUsModel);

        // 2️⃣ If Save Successful → Send Email
        if ("SUCCESS".equalsIgnoreCase((String) response.getHttpStatus())) {

            ContactUs savedContact =
                    (ContactUs) response.getData();

            if (savedContact != null) {

                try {

                    log.info("Request : sending email for contact us raised by: "
                            + savedContact.getUserEmail()
                            + " Subject : "
                            + savedContact.getSubject()
                            + " Method Name " + methodName);

                    CommonMailModel commonMailModel = new CommonMailModel();
                    Map<String, Object> param = new HashMap<>();

                    // Template Parameters
                    param.put("user_email", savedContact.getUserEmail());
                    param.put("user_phone", savedContact.getUserPhone());
                    param.put("subject", savedContact.getSubject());
                    param.put("description", savedContact.getDescription());
                    param.put("created_at", savedContact.getCreatedAt());

                    commonMailModel.setTemplateId(
                            CommonConstants.CONTACT_US_EMAIL_TEMPLATE_ID);

                    // Send to Support
                    commonMailModel.setEmailList(
                            List.of(toEmail,ccEmail)
                    );
                    commonMailModel.setCreatedBy(savedContact.getUserEmail());
                    commonMailModel.setParam(param);

                    ResponseModel emailResponse =
                            emailServiceImpl.sendEmail(commonMailModel);

                    if ("success".equalsIgnoreCase((String) emailResponse.getMessage())) {

                        log.info("Response : Email Send successfully for contact us raised by: "
                                + savedContact.getUserEmail());

                    } else {

                        log.error("Response : Email Send unsuccessfull for contact us raised by: "
                                + savedContact.getUserEmail());
                    }

                } catch (Exception e) {

                    log.error("Email sending failed in ContactUs :: {}",
                            e.getMessage());
                }
            }
        }

    } catch (Exception e) {

        log.error("ERROR :: {} :: Exception occurred", methodName, e);

        response.setHttpStatus("ERROR");
        response.setMessage("Something went wrong");
    }

    return response;
}
}
