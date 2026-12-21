package com.insuretech.survey.serviceImpl;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Date;
import java.sql.Timestamp;
import java.text.ParseException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
import java.util.function.BiConsumer;

import org.apache.commons.beanutils.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.insuretech.survey.constant.CommonConstants;
import com.insuretech.survey.entity.CalculationLabourAssessmentPro;
import com.insuretech.survey.entity.CalculationPartAssessmentPro;
import com.insuretech.survey.entity.LossDetails;
import com.insuretech.survey.entity.MetalCalculation;
import com.insuretech.survey.entity.MetalType;
import com.insuretech.survey.entity.TotalLoss;
import com.insuretech.survey.entity.TotalLossCustomField;
import com.insuretech.survey.entity.TotalLossRecommendationTemplate;
import com.insuretech.survey.model.CalculationPartAssessmentProModel;
import com.insuretech.survey.model.CustomFieldModel;
import com.insuretech.survey.model.DashboardStatusmodel;
import com.insuretech.survey.model.MetalCalculationModel;
import com.insuretech.survey.model.ResponseModel;
import com.insuretech.survey.model.SaveCustomFieldsModel;
import com.insuretech.survey.model.TotalLossModel;
import com.insuretech.survey.service.CalculationService;

import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class CalculationServiceImpl extends AbstractMasterRepository implements CalculationService {

	@Autowired
	private EntityManager entityManager;

	@Override
	public ResponseModel calculateMaterialType(String metalCode, BigDecimal amount, Integer depreciationPercent,
			Integer gst, String companyGenId, Long insurenceGenId) {
		ResponseModel model = new ResponseModel();
		Map<String, Object> map = new HashMap<String, Object>();
		try {
			if (amount != null && depreciationPercent != null) {
//              BigDecimal amount = BigDecimal.valueOf(amount);
				BigDecimal bdGst = BigDecimal.valueOf(gst);
				BigDecimal bdDepreciation = BigDecimal.valueOf(depreciationPercent);

				BigDecimal sum = amount.multiply(bdGst).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);

				BigDecimal totalAmount = amount.add(sum);

				BigDecimal depreciationAmount = totalAmount.multiply(bdDepreciation).divide(BigDecimal.valueOf(100), 2,
						RoundingMode.HALF_UP);

				BigDecimal assessedAmount = totalAmount.subtract(depreciationAmount);
				map.put("totalAmount", totalAmount);
				map.put("depreciationAmount", depreciationAmount);
				map.put("assessedAmount", assessedAmount);
				model.setData(map);
				model.setHttpStatus("OK");
				// Use these values or set them to response
				log.info("sum " + sum);
				log.info("totalAmount " + totalAmount);
				log.info("depreciationAmount " + depreciationAmount);
			} else if (metalCode == null || metalCode.isEmpty() || metalCode.isBlank()) {

				List<String> material = metalTypeRepo.findAllCode();
				model.setData(material);
				model.setHttpStatus("OK");
			} else if (metalCode != null) {

				if (metalCode.equalsIgnoreCase("M")) {
					String metalDep = calculateMetalDep(insurenceGenId, companyGenId);
					log.info("metalDep : " + metalDep);
					Map<String, String> map1 = new HashMap<>();
					map1.put("materialType", metalDep);
					model.setData(map1);
					model.setHttpStatus("OK");
				} else {
//          else {
					MetalType type = metalTypeRepo.findByCode(metalCode);
					model.setData(type);
					model.setHttpStatus("OK");
				}

			}

		} catch (Exception e) {
			// TODO: handle exception
		}

		return model;
	}

	@Override
	public ResponseModel calculateLabourCalculation(Long paintEstmate, Integer lessPaintPercent, Long replaceAmount,
			Long repairAmount, Integer labourPercent) {
		ResponseModel model = new ResponseModel();
		Map<String, Object> map = new HashMap<String, Object>();
		try {
			BigDecimal lessPaintAmount = BigDecimal.ZERO;
			BigDecimal allowedPaintAmount = BigDecimal.ZERO;
			BigDecimal repairGst = BigDecimal.ZERO;
			BigDecimal replaceGst = BigDecimal.ZERO;

			if (paintEstmate != null && lessPaintPercent != null) {
				// Convert Long and Integer to BigDecimal
				BigDecimal bdPaintEstimate = BigDecimal.valueOf(paintEstmate);
				BigDecimal bdLessPaintPercent = BigDecimal.valueOf(lessPaintPercent);

				// Perform calculation
				lessPaintAmount = bdPaintEstimate.multiply(bdLessPaintPercent).divide(BigDecimal.valueOf(100), 2,
						RoundingMode.HALF_UP);

				allowedPaintAmount = bdPaintEstimate.subtract(lessPaintAmount);

				map.put("lessPaintAmount", lessPaintAmount);
				map.put("allowedPaintAmount", allowedPaintAmount);
				model.setHttpStatus("OK");

				model.setData(map);
			} else if ((replaceAmount != null || repairAmount != null) && labourPercent != null) {
				BigDecimal bdlabourPercent = BigDecimal.valueOf(labourPercent);
				if (replaceAmount != null) {

					BigDecimal bdreplaceAmount = BigDecimal.valueOf(replaceAmount);
					replaceGst = bdreplaceAmount.multiply(bdlabourPercent).divide(BigDecimal.valueOf(100), 2,
							RoundingMode.HALF_UP);

					map.put("replaceGst", replaceGst);
					map.put("remarks", CommonConstants.SAVE_REMARK_REPLACE);

					model.setData(map);

					model.setHttpStatus("OK");

				} else if (repairAmount != null) {
					BigDecimal bdrepairAmount = BigDecimal.valueOf(repairAmount);
					repairGst = bdrepairAmount.multiply(bdlabourPercent).divide(BigDecimal.valueOf(100), 2,
							RoundingMode.HALF_UP);
					map.put("repairGst", repairGst);
					map.put("remarks", CommonConstants.SAVE_REMARK_REPAIR);
					model.setHttpStatus("OK");
					model.setData(map);

				}
			}

		} catch (Exception e) {
			// TODO: handle exception
			model.setMessage("Error : " + e.getLocalizedMessage());
		}
		return model;
	}

	@Override
	public ResponseModel getpannelcalculation(String companyGenId, Long insurenceGenId) {
		String methodName = "getpannelcalculation";
		ResponseModel model = new ResponseModel();
		try {

			LossDetails lossDetails = lossDetailsRepo.findByInsurenceGenIdAndCompanyGenId(insurenceGenId, companyGenId);
			try {
				MetalCalculation metal = metalCalculationRepository.findByInsurenceGenIdAndCompanyGenId(insurenceGenId,
						companyGenId);
				lossDetails.setTaxPaidToggle(metal.getTaxPaidToggle());
				lossDetails.setTotalEstimate(metal.getTotalestimate());
				lossDetails.setGstPortion(metal.getGstPortion());
				lossDetails.setSubtotal(metal.getSubtotal());
			} catch (Exception e) {
				// TODO: handle exception
			}
			model.setData(lossDetails);
			model.setHttpStatus("OK");
		} catch (Exception e) {
			model.setHttpStatus(
					"Error Occur while fetch the LossDetails... Method Name : " + methodName + "class :" + getClass());
			model.setMessage("Error : " + e.getLocalizedMessage());
		}

		return model;
	}

	@Override
	public ResponseModel getpannelcalculation(MetalCalculationModel metalModel) {
		ResponseModel response = new ResponseModel();

		try {
			MetalCalculation existingRecord = metalCalculationRepository
					.findByInsurenceGenIdAndCompanyGenId(metalModel.getInsurenceGenId(), metalModel.getCompanyGenId());

			if (existingRecord != null) {
				// ✅ Update existing
				BeanUtils.copyProperties(existingRecord, metalModel);
				existingRecord.setUpdatedDtm(new Timestamp(System.currentTimeMillis()));
				MetalCalculation saved = metalCalculationRepository.save(existingRecord);

				response.setData(saved);
				response.setMessage("Updated successfully");
				response.setHttpStatus(HttpStatus.OK);
				response.setName("getpannelcalculation");

				log.info("Updated MetalCalculation for Company: " + metalModel.getCompanyGenId() + ", InsuranceId: "
						+ metalModel.getInsurenceGenId());
			} else {
				// ✅ Create new
				MetalCalculation metalCalculation = new MetalCalculation();
				BeanUtils.copyProperties(metalCalculation, metalModel);
				metalCalculation.setCreatedDtm(new Timestamp(System.currentTimeMillis()));
				MetalCalculation saved = metalCalculationRepository.save(metalCalculation);

				response.setData(saved);
				response.setMessage("Created successfully");
				response.setHttpStatus(201);
				response.setName("getpannelcalculation");

				log.info("Created new MetalCalculation for Company: " + metalModel.getCompanyGenId() + ", InsuranceId: "
						+ metalModel.getInsurenceGenId());
			}
		} catch (Exception e) {
			log.error("Error in getpannelcalculation for Company: " + metalModel.getCompanyGenId() + ", InsuranceId: "
					+ metalModel.getInsurenceGenId(), e);
			response.setData(null);
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error occurred while processing MetalCalculation");
			response.setHttpStatus(500);
			response.setName("getpannelcalculation");
		}

		return response;
	}

	@Override
	public DashboardStatusmodel dashboardRequestStatusEmail(String email) {
		DashboardStatusmodel model = new DashboardStatusmodel();
		try {
			long totalCount = userSurveyorBasicDetailsRepo.count();
			long count = userSurveyorBasicDetailsRepo.countByCurrentStatusInAndSurveyorEmail(Arrays.asList(7, 9),
					email);
			log.info("Total Request In DATABASE: " + totalCount + "     Toatal Approved Conclusion:  " + count);
			model.setTotalConclusion(count);
			model.setTotalRequest(totalCount);

		} catch (Exception e) {

		}

		return model;
	}
	//kishore start

	@Override
	public ResponseModel dashboardRequestStatus(String userLoginId, String companyRegGenId, List<String> roleId, String branchId) {
	    String methodName = "dashboardRequestStatus";
	    ResponseModel response = new ResponseModel();
	    try {
	        boolean isAdmin = roleId.contains(CommonConstants.ADMIN_ROLE);
	        boolean isInitiator = roleId.contains(CommonConstants.INITIATOR_ROLE);
	        boolean isIndividualSurveyor = roleId.contains(CommonConstants.INDIVIDUAL_SURVEYOR_ROLE);

	        LocalDate today = LocalDate.now();
	        LocalDateTime startOfToday = today.atStartOfDay();
	        LocalDateTime startOfTomorrow = today.plusDays(1).atStartOfDay();

	        // Base query conditions
	        String motorBase = " WHERE u.companyGenId = :companyGenId ";
	        String cattleBase = " WHERE u.companyGenId = :companyGenId ";

	        boolean useLoginId = false;
	        if (isInitiator || isIndividualSurveyor) {
	            motorBase += " AND u.createdBy = :loginId ";
	            cattleBase += " AND u.createdBy = :loginId ";
	            useLoginId = true;
	        } else if (!isAdmin) {
	            motorBase += " AND u.assignTo = :loginId ";
	            cattleBase += " AND u.assignTo = :loginId ";
	            useLoginId = true;
	        }

	        if (branchId != null && !branchId.equalsIgnoreCase("null")) {
	            motorBase += " AND u.branchId = " + branchId;
	            cattleBase += " AND u.branchId = " + branchId;
	        }

	        // Execute queries for each status bucket
	        long cancelled = getMergedCount(motorBase + " AND u.currentStatus = 30", cattleBase + " AND u.currentStatus = 30", companyRegGenId, userLoginId, useLoginId);
	        long closed = getMergedCount(motorBase + " AND u.currentStatus = 26", cattleBase + " AND u.currentStatus = 26", companyRegGenId, userLoginId, useLoginId);
	        long pending = getMergedCount(motorBase + " AND u.currentStatus NOT IN (26,30)", cattleBase + " AND u.currentStatus NOT IN (26,30)", companyRegGenId, userLoginId, useLoginId);
	        long totalToday = getMergedCount(motorBase + " AND u.createdDate >= :start AND u.createdDate < :end", cattleBase + " AND u.createdDtm >= :start AND u.createdDtm < :end", companyRegGenId, userLoginId, useLoginId, startOfToday, startOfTomorrow);

	        Map<String, Long> counts = new HashMap<>();
	        counts.put("cancelled_count", cancelled);
	        counts.put("closed_count", closed);
	        counts.put("pending_count", pending);
	        counts.put("today_count", totalToday);
	        long totalGlobalCount = getMergedCount(motorBase, cattleBase, companyRegGenId, userLoginId, useLoginId);
	        long motorCount = getMotorCount(motorBase,companyRegGenId,userLoginId,useLoginId);
	        counts.put("all_count", totalGlobalCount); 
	        counts.put("motor_count", motorCount);

	        response.setData(counts);
	        response.setHttpStatus(HttpStatus.OK);
	        response.setMessage("Data found");

	    } catch (Exception e) {
	        log.error("Error in dashboardRequestStatus: " + e.getMessage());
	        response.setMessage("Error: " + e.getLocalizedMessage());
	    }
	    return response;
	}

	// Helper method to keep code clean
	private long getMergedCount(String mSub, String cSub, String compId, String loginId, boolean useLogin, Object... times) {
	    Query m = entityManager.createQuery("SELECT count(u) FROM UserSurveyorBasicDetails u " + mSub).setParameter("companyGenId", compId);
	    Query c = entityManager.createQuery("SELECT count(u) FROM CattleIntimationDetails u " + cSub).setParameter("companyGenId", compId);
	    if (useLogin) { m.setParameter("loginId", loginId); c.setParameter("loginId", loginId); }
	    if (times.length > 0) { m.setParameter("start", times[0]).setParameter("end", times[1]); c.setParameter("start", times[0]).setParameter("end", times[1]); }
	    return (long) m.getSingleResult() + (long) c.getSingleResult();
	}
	
	private long getMotorCount(String subQuery,
	        String compId,
	        String loginId,
	        boolean useLogin,
	        Object... times) {

	    Query q = entityManager.createQuery(
	        "SELECT count(u) FROM UserSurveyorBasicDetails u " + subQuery);

	    q.setParameter("companyGenId", compId);

	    if (useLogin) {
	        q.setParameter("loginId", loginId);
	    }

	    if (times.length > 0) {
	        q.setParameter("start", times[0]);
	        q.setParameter("end", times[1]);
	    }

	    return (long) q.getSingleResult();
	}
	
	//kishore end
	public String calculateMetalDep(long insurenceGenId, String companyGenId) throws ParseException {
		String methodName = "calculateMetalDep";
		try {
			String sql = "select  v.dor,b.date_of_loss\r\n" + "from insuredb.user_surveyor_basic_details b\r\n"
					+ "join  insuredb.vehicle_details v \r\n" + "on b.insurance_claim_id =v.insurence_gen_id "
					+ "where v.insurence_gen_id='" + insurenceGenId + "' and v.company_gen_id='" + companyGenId + "'";

			Query query = entityManager.createNativeQuery(sql);
			// Retrieve the result list
			List<Object[]> results = query.getResultList();
			if (results != null && !results.isEmpty()) {
				Object[] row = results.get(0);

//              String dorStrng = (String) row[0];
//
//              String dateStr = (String) row[0];
//              Instant instant = Instant.parse(dateStr);
//              Timestamp dor = Timestamp.from(instant);
				String dateStr = String.valueOf(row[0]).trim();
				Timestamp dor;

				if (dateStr.matches("\\d{4}-\\d{2}-\\d{2}")) {
					// Date only
					LocalDate localDate = LocalDate.parse(dateStr, DateTimeFormatter.ISO_LOCAL_DATE);
					dor = Timestamp.valueOf(localDate.atStartOfDay());
				} else {
					// ISO instant
					Instant instant = Instant.parse(dateStr);
					dor = Timestamp.from(instant);
				}

				Timestamp dol = new Timestamp(((Date) row[1]).getTime());

				if (dol == null || dor == null || dol.before(dor)) {
					return "";
				}

				long diffInMillis = dol.getTime() - dor.getTime();
				long diffInDays = TimeUnit.MILLISECONDS.toDays(diffInMillis);

				if (diffInDays <= 183) {
					return CommonConstants.MAP_METAL_DEP.get("NOT_EXCEEDING_SIX_MONTHS");
				} else if (diffInDays > 183 && diffInDays <= 365) {
					return CommonConstants.MAP_METAL_DEP.get("SIX_MONTHS_TO_ONE_YEAR");
				} else if (diffInDays > 365 && diffInDays <= 730) {
					return CommonConstants.MAP_METAL_DEP.get("ONE_YEAR_TO_TWO_YEAR");
				} else if (diffInDays > 730 && diffInDays <= 1095) {
					return CommonConstants.MAP_METAL_DEP.get("TWO_YEAR_TO_THREE_YEAR");
				} else if (diffInDays > 1095 && diffInDays <= 1460) {
					return CommonConstants.MAP_METAL_DEP.get("THREE_YEAR_TO_FOUR_YEAR");
				} else if (diffInDays > 1460 && diffInDays <= 1825) {
					return CommonConstants.MAP_METAL_DEP.get("FOUR_YEAR_TO_FIVE_YEAR");
				} else if (diffInDays > 1825 && diffInDays <= 3650) {
					return CommonConstants.MAP_METAL_DEP.get("FIVE_YEAR_TO_TEN_YEAR");
				} else {
					return CommonConstants.MAP_METAL_DEP.get("MORE_THEN_TEN_YEAR");
				}
			}

		} catch (Exception e) {
			log.error("An error occurred error :  " + e.getMessage(),
					"  Method Name" + methodName + " Class : " + this.getClass());
		}
		return "";

	}

	@Override
	public ResponseModel FindCalculationTotalAssessmentPro(String companyGenId, Long insurenceGenId) {
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request received to fetch TotalAssessmentPro for companyGenId: {}, insurenceGenId: {}",
					companyGenId, insurenceGenId);

			CalculationPartAssessmentPro entity = calculationPartAssessmentProRepo
					.findByCompanyGenIdAndInsurenceGenId(companyGenId, insurenceGenId);

			if (entity != null) {
				log.info("Record found with id: {}", entity.getId());

				response.setName("SUCCESS");
				response.setMessage("Record fetched successfully");
				response.setData(entity);
				response.setHttpStatus(200);
			} else {
				log.warn("No record found for companyGenId: {}, insurenceGenId: {}", companyGenId, insurenceGenId);

				response.setName("NOT_FOUND");
				response.setMessage("No record found for given identifiers");
				response.setData(null);
				response.setHttpStatus(404);
			}

		} catch (Exception e) {
			log.error("Error occurred while fetching TotalAssessmentPro: ", e);

			response.setName("ERROR");
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error occurred while fetching: " + e.getMessage());
			response.setHttpStatus(500);
			response.setData(null);
		}

		return response;
	}

	@Override
	public ResponseModel CalculationLabourTotalAssessmentPro(String companyGenId, Long insurenceGenId) {
		ResponseModel response = new ResponseModel();

		try {
			log.info("Request received to fetch Labour TotalAssessmentPro for companyGenId: {}, insurenceGenId: {}",
					companyGenId, insurenceGenId);

			CalculationLabourAssessmentPro entity = calculationLabourAssessmentProRepo
					.findByCompanyGenIdAndInsurenceGenId(companyGenId, insurenceGenId);

			if (entity != null) {
				log.info("Record found with id: {}", entity.getId());

				response.setName("SUCCESS");
				response.setMessage("Record fetched successfully");
				response.setData(entity);
				response.setHttpStatus(200);
			} else {
				log.warn("No record found for companyGenId: {}, insurenceGenId: {}", companyGenId, insurenceGenId);

				response.setName("NOT_FOUND");
				response.setMessage("No record found for given identifiers");
				response.setData(null);
				response.setHttpStatus(404);
			}

		} catch (Exception e) {
			log.error("Error occurred while fetching TotalAssessmentPro: ", e);

			response.setName("ERROR");
			response.setMessage("Error : " + e.getLocalizedMessage());
			// response.setMessage("Error occurred while fetching: " + e.getMessage());
			response.setHttpStatus(500);
			response.setData(null);
		}

		return response;
	}

	@Override
	public ResponseModel fetchMaterialType(String companyGenId, Long insurenceGenId) {
		ResponseModel model = new ResponseModel();
		Map<String, Object> map = new HashMap<String, Object>();
		try {
			List<Map<String,String>> material = metalTypeRepo.findAllMetalType();
			String metalDep = calculateMetalDep(insurenceGenId, companyGenId);
			if(metalDep!=null && !metalDep.isBlank() && !metalDep.isEmpty()) {
				log.info("metalDep : " + metalDep);
				Map<String, String> map1 = new HashMap<>();
				map1.put("type", "M");
				map1.put("dep", metalDep);
				material.add(map1);
			}
			
			model.setData(material);
			model.setMessage("success");
			model.setHttpStatus(HttpStatus.OK);
		} catch (Exception e) {
	         e.printStackTrace();
	         model.setMessage("Error : "+e.getLocalizedMessage());
	         model.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
		}

		return model;
	}
	
	
	//chnges aayush start 24/9/2026
	
	@Override
public ResponseModel saveTotalLoss(TotalLossModel model) {

    ResponseModel response = new ResponseModel();

    try {

        // Validate reference number
        if (model == null ||
            model.getReferenceNo() == null ||
            model.getReferenceNo().trim().isEmpty()) {

            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Reference number is required");
            return response;
        }

        String referenceNo = model.getReferenceNo().trim();

        // Check existing record
        TotalLoss totalLoss = totalLossRepo
                .findByReferenceNo(referenceNo)
                .orElse(null);

        if (totalLoss == null) {

            // New record
            totalLoss = new TotalLoss();

            totalLoss.setReferenceNo(referenceNo);
            totalLoss.setCreatedDtm(
                    new Timestamp(System.currentTimeMillis())
            );

        } else {

            // Existing record - Update
            totalLoss.setUpdatedDtm(
                    new Timestamp(System.currentTimeMillis())
            );
        }

        // =====================================================
        // BASIC DETAILS
        // =====================================================

        totalLoss.setIdv(model.getIdv());
        totalLoss.setRti(model.getRti());
        totalLoss.setRtiAmount(model.getRtiAmount());
        totalLoss.setCashLoss(model.getCashLoss());

        totalLoss.setMissingItem(model.getMissingItem());

        totalLoss.setWreckSalvageRc(
                model.getWreckSalvageRc()
        );

        totalLoss.setWreckSalvageWithoutRc(
                model.getWreckSalvageWithoutRc()
        );


        // =====================================================
        // ASSESSMENT ON REPAIR BASIS
        // =====================================================

        totalLoss.setAssssmentamountRepairBasis(
                model.getAssssmentamountRepairBasis()
        );

        totalLoss.setLessDeduction(
                model.getLessDeduction()
        );

        totalLoss.setAssessmentRepairBasis(
                model.getAssessmentRepairBasis()
        );

        totalLoss.setRemarkAmount(
                model.getRemarkAmount()
        );


        // =====================================================
        // ASSESSMENT ON TOTAL LOSS BASIS
        // =====================================================

        totalLoss.setPolicyExcess(
                model.getPolicyExcess()
        );
        totalLoss.setAssessmentTotalLoss(
                model.getAssessmentTotalLoss()
        );


        // =====================================================
        // ASSESSMENT ON NET OF SALVAGE LOSS BASIS WITH RC
        // =====================================================

        totalLoss.setAssessmentSalvageLossWithRc(
                model.getAssessmentSalvageLossWithRc()
        );


        // =====================================================
        // ASSESSMENT ON NET OF SALVAGE LOSS BASIS WITHOUT RC
        // =====================================================

        totalLoss.setAssessmentSalvageLossWoRc(
                model.getAssessmentSalvageLossWoRc()
        );


        // =====================================================
        // ASSESSMENT ON RETURN TO INVOICE BASIS WITH RC
        // =====================================================

        totalLoss.setAssessmentReturnInvoiceWithRc(
                model.getAssessmentReturnInvoiceWithRc()
        );


        // =====================================================
        // ASSESSMENT ON RETURN TO INVOICE BASIS WITHOUT RC
        // =====================================================

        totalLoss.setAssessmentReturnInvoiceWoRc(
                model.getAssessmentReturnInvoiceWoRc()
        );


        // =====================================================
        // ASSESSMENT ON CASH LOSS ON REPAIRS BASIS
        // =====================================================

        totalLoss.setNewPartCost(
                model.getNewPartCost()
        );

        totalLoss.setDamagePartCost(
                model.getDamagePartCost()
        );

        totalLoss.setTax(
                model.getTax()
        );

        totalLoss.setTotalPartValue(
                model.getTotalPartValue()
        );

        totalLoss.setDepreciation(
                model.getDepreciation()
        );

        totalLoss.setPartDepreciation(
                model.getPartDepreciation()
        );

        totalLoss.setPartDepreciationValue(
                model.getPartDepreciationValue()
        );

        totalLoss.setLabourCharges(
                model.getLabourCharges()
        );

        totalLoss.setSubTotal(
                model.getSubTotal()
        );

        totalLoss.setCashLossIndemnity(
                model.getCashLossIndemnity()
        );
        totalLoss.setCashLossIndemnityValue(
                model.getCashLossIndemnityValue()
        );

        totalLoss.setSalvageValue(
                model.getSalvageValue()
        );

        totalLoss.setExcessClause(
                model.getExcessClause()
        );

        totalLoss.setImtLiability(
                model.getImtLiability()
        );

        totalLoss.setAssessmentCashLossRepairsBasis(
                model.getAssessmentCashLossRepairsBasis()
        );

        totalLoss.setJasperHtml(model.getJasperHtml());


        totalLoss.setShowRepairs(model.getShowRepairs());
        totalLoss.setShowTotalLoss(model.getShowTotalLoss());
        totalLoss.setShowSalvageRC(model.getShowSalvageRC());
        totalLoss.setShowSalvageNoRC(model.getShowSalvageNoRC());
        totalLoss.setShowRTIRC(model.getShowRTIRC());
        totalLoss.setShowRTINoRC(model.getShowRTINoRC());
        totalLoss.setShowCashLoss(model.getShowCashLoss());
        totalLoss.setShowSummary(model.getShowSummary());
        // =====================================================
        // SAVE
        // =====================================================

        TotalLoss savedTotalLoss =
                totalLossRepo.saveAndFlush(totalLoss);

        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Total Loss data saved successfully");
        response.setData(savedTotalLoss);

    } catch (Exception e) {

        log.error("Error while saving Total Loss", e);

        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        response.setMessage(
                "Error while saving Total Loss: "
                + e.getLocalizedMessage()
        );
    }

    return response;
}
	@Override
	public ResponseModel getTotalLoss(String referenceNo) {

	    ResponseModel response = new ResponseModel();

	    try {

	        if (referenceNo == null || referenceNo.trim().isEmpty()) {

	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("Reference number is required");
	            return response;
	        }

	        Optional<TotalLoss> totalLoss =
	                totalLossRepo.findByReferenceNo(referenceNo.trim());

	        if (totalLoss.isEmpty()) {

	            response.setHttpStatus(HttpStatus.NOT_FOUND);
	            response.setMessage(
	                    "Total Loss data not found for reference number: "
	                    + referenceNo);

	            return response;
	        }

	        response.setHttpStatus(HttpStatus.OK);
	        response.setMessage("Total Loss data fetched successfully");
	        response.setData(totalLoss.get());

	    } catch (Exception e) {

	        log.error("Error while fetching Total Loss", e);

	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage("Error while fetching Total Loss: "
	                + e.getLocalizedMessage());
	    }

	    return response;
	}
	
	@Override
	public ResponseModel deleteTotalLoss(String referenceNo) {

	    ResponseModel response = new ResponseModel();

	    try {

	        // Validate reference number
	        if (referenceNo == null || referenceNo.trim().isEmpty()) {

	            response.setHttpStatus(HttpStatus.BAD_REQUEST);
	            response.setMessage("Reference number is required");
	            return response;
	        }

	        String refNo = referenceNo.trim();

	        // Find existing Total Loss
	        Optional<TotalLoss> totalLoss =
	                totalLossRepo.findByReferenceNo(refNo);

	        if (totalLoss.isEmpty()) {

	            response.setHttpStatus(HttpStatus.NOT_FOUND);
	            response.setMessage(
	                    "Total Loss data not found for reference number: " + refNo
	            );

	            return response;
	        }

	        // Delete record
	        totalLossRepo.delete(totalLoss.get());

	        response.setHttpStatus(HttpStatus.OK);
	        response.setMessage("Total Loss data deleted successfully");
	        response.setData(null);

	    } catch (Exception e) {

	        log.error(
	                "Error while deleting Total Loss for referenceNo: {}",
	                referenceNo,
	                e
	        );

	        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
	        response.setMessage(
	                "Error while deleting Total Loss: "
	                        + e.getLocalizedMessage()
	        );
	    }

	    return response;
	}
	

@Override
public ResponseModel getActiveTotalLossRecommendationTemplate() {

    ResponseModel response = new ResponseModel();

    try {

        Optional<TotalLossRecommendationTemplate> template =
                totalLossRecommendationTemplateRepo
                .findTopByActiveTrueOrderByRecommendationGenIdDesc();

        if (template.isPresent()) {

            response.setHttpStatus(HttpStatus.OK);
            response.setMessage(
                "Recommendation template fetched successfully"
            );
            response.setData(template.get());

        } else {

            response.setHttpStatus(HttpStatus.NOT_FOUND);
            response.setMessage(
                "Active recommendation template not found"
            );
            response.setData(null);
        }

    } catch (Exception e) {

        log.error(
            "Error while fetching recommendation template",
            e
        );

        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        response.setMessage(
            "Error while fetching recommendation template: "
            + e.getLocalizedMessage()
        );
        response.setData(null);
    }

    return response;
}

@Override
public ResponseModel saveTotalLossCustomFields(SaveCustomFieldsModel model) {

    ResponseModel response = new ResponseModel();

    try {

        if (model == null || model.getReferenceNo() == null
                || model.getReferenceNo().trim().isEmpty()) {

            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Reference number is required");
            return response;
        }

        String referenceNo = model.getReferenceNo().trim();

        // Delete previous custom fields for this reference number
     // Fetch existing custom fields
        List<TotalLossCustomField> existingFields =
                totalLossCustomFieldRepository.findByReferenceNo(referenceNo);

        // Delete old custom fields
        if (!existingFields.isEmpty()) {
            totalLossCustomFieldRepository.deleteAll(existingFields);
        }
        List<TotalLossCustomField> savedFields = new java.util.ArrayList<>();

        if (model.getCustomFields() != null) {

            for (CustomFieldModel field : model.getCustomFields()) {

                if (field == null) {
                    continue;
                }

                String name = field.getName() == null ? "" : field.getName().trim();
                String value = field.getValue() == null ? "" : field.getValue().trim();

                if (name.isEmpty() && value.isEmpty()) {
                    continue;
                }

                TotalLossCustomField entity = new TotalLossCustomField();

                entity.setReferenceNo(referenceNo);
                entity.setFieldName(name);
                entity.setFieldValue(value);

                savedFields.add(entity);
            }
        }

        List<TotalLossCustomField> result =
                totalLossCustomFieldRepository.saveAll(savedFields);

        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Custom fields saved successfully");
        response.setData(result);

    } catch (Exception e) {

        log.error("Error while saving Total Loss custom fields", e);

        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        response.setMessage("Error while saving custom fields: " + e.getLocalizedMessage());
    }

    return response;
}

@Override
public ResponseModel getTotalLossCustomFields(String referenceNo) {

    ResponseModel response = new ResponseModel();

    try {

        if (referenceNo == null || referenceNo.trim().isEmpty()) {

            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Reference number is required");
            return response;
        }

        List<TotalLossCustomField> fields =
                totalLossCustomFieldRepository.findByReferenceNo(referenceNo.trim());

        List<CustomFieldModel> result = new java.util.ArrayList<>();

        for (TotalLossCustomField field : fields) {

            CustomFieldModel customField = new CustomFieldModel();

            customField.setName(field.getFieldName());
            customField.setValue(field.getFieldValue());
            customField.setCustomFieldId(field.getCustomFieldId());

            result.add(customField);
        }

        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Custom fields fetched successfully");
        response.setData(result);

    } catch (Exception e) {

        log.error("Error while fetching Total Loss custom fields", e);

        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        response.setMessage("Error while fetching custom fields: " + e.getLocalizedMessage());
    }

    return response;
}



@Override
public ResponseModel deleteAllTotalLossCustomFields(String referenceNo) {

    ResponseModel response = new ResponseModel();

    try {
        if (referenceNo == null || referenceNo.trim().isEmpty()) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Reference number is required");
            return response;
        }

        List<TotalLossCustomField> fields =
                totalLossCustomFieldRepository.findByReferenceNo(
                        referenceNo.trim()
                );

        if (!fields.isEmpty()) {
            totalLossCustomFieldRepository.deleteAll(fields);
        }

        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("All custom fields deleted successfully");
        response.setData(null);

    } catch (Exception e) {
        log.error("Error deleting custom fields", e);

        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        response.setMessage(
                "Error deleting custom fields: " + e.getLocalizedMessage()
        );
    }

    return response;
}



@Override
public ResponseModel deleteSingleTotalLossCustomField(Long customFieldId) {

    ResponseModel response = new ResponseModel();

    try {
        if (customFieldId == null) {
            response.setHttpStatus(HttpStatus.BAD_REQUEST);
            response.setMessage("Custom field ID is required");
            return response;
        }

        Optional<TotalLossCustomField> field =
                totalLossCustomFieldRepository.findById(customFieldId);

        if (field.isEmpty()) {
            response.setHttpStatus(HttpStatus.NOT_FOUND);
            response.setMessage("Custom field not found");
            return response;
        }

        totalLossCustomFieldRepository.delete(field.get());

        response.setHttpStatus(HttpStatus.OK);
        response.setMessage("Custom field deleted successfully");
        response.setData(null);

    } catch (Exception e) {
        log.error("Error deleting custom field", e);

        response.setHttpStatus(HttpStatus.INTERNAL_SERVER_ERROR);
        response.setMessage(
                "Error deleting custom field: " + e.getLocalizedMessage()
        );
    }

    return response;
}


	@Override
	public ResponseModel insurerDashboardRequestStatus(
	        String userLoginId,
	        String companyRegGenId,
	        List<String> roleId,
	        String branchId,
	        String fullName,
	        List<String> assignedCompanyGenIds,
	        String selectedCompanyGenId) {
	    String methodName = "dashboardRequestStatus";
	    ResponseModel response = new ResponseModel();
	    try {
	        // boolean isAdmin = roleId.contains(CommonConstants.ADMIN_ROLE);
	        // boolean isInitiator = roleId.contains(CommonConstants.INITIATOR_ROLE);
	        // boolean isIndividualSurveyor = roleId.contains(CommonConstants.INDIVIDUAL_SURVEYOR_ROLE);
	    	boolean isRole008 = roleId != null && roleId.contains("008");

boolean hasInsurerName = fullName != null
        && !fullName.trim().isEmpty()
        && !"null".equalsIgnoreCase(fullName.trim());
boolean hasSelectedCompany = isRole008
&& selectedCompanyGenId != null
&& !selectedCompanyGenId.trim().isEmpty()
&& !"null".equalsIgnoreCase(selectedCompanyGenId.trim());

if (!isRole008 &&
        (assignedCompanyGenIds == null || assignedCompanyGenIds.isEmpty())) {

    Map<String, Long> counts = new HashMap<>();
    counts.put("cancelled_count", 0L);
    counts.put("closed_count", 0L);
    counts.put("pending_count", 0L);
    counts.put("today_count", 0L);
    counts.put("all_count", 0L);
    counts.put("motor_count", 0L);

    response.setData(counts);
    response.setHttpStatus(HttpStatus.OK);
    response.setMessage("No assigned companies found");
    return response;
}
	        LocalDate today = LocalDate.now();
	        LocalDateTime startOfToday = today.atStartOfDay();
	        LocalDateTime startOfTomorrow = today.plusDays(1).atStartOfDay();

	        // Base query conditions
	        String motorBase = " WHERE 1=1 ";
String cattleBase = " WHERE 1=1 ";

if (!isRole008) {

    motorBase += " AND u.companyGenId IN :assignedCompanyGenIds ";
    cattleBase += " AND u.companyGenId IN :assignedCompanyGenIds ";

    if (hasInsurerName) {
        motorBase +=
            " AND LOWER(TRIM(u.insurerName)) = LOWER(TRIM(:fullName)) ";

        cattleBase +=
            " AND LOWER(TRIM(u.insurerName)) = LOWER(TRIM(:fullName)) ";
    }
}
if (hasSelectedCompany) {
    motorBase += " AND u.companyGenId = :selectedCompanyGenId ";
    cattleBase += " AND u.companyGenId = :selectedCompanyGenId ";
}
	        // boolean useLoginId = false;
	        // if (isInitiator || isIndividualSurveyor) {
	        //     motorBase += " AND u.createdBy = :loginId ";
	        //     cattleBase += " AND u.createdBy = :loginId ";
	        //     useLoginId = true;
	        // } else if (!isAdmin) {
	        //     motorBase += " AND u.assignTo = :loginId ";
	        //     cattleBase += " AND u.assignTo = :loginId ";
	        //     useLoginId = true;
	        // }

	       if (branchId != null
        && !branchId.trim().isEmpty()
        && !branchId.equalsIgnoreCase("null")) {

    motorBase += " AND u.branchId = :branchId ";
    cattleBase += " AND u.branchId = :branchId ";
}
	       long cancelled = getInsurerMergedCount(
	    	        motorBase + " AND u.currentStatus = 30",
	    	        cattleBase + " AND u.currentStatus = 30",
	    	        fullName, branchId, assignedCompanyGenIds,
	    	        isRole008, selectedCompanyGenId
	    	);

	    	long closed = getInsurerMergedCount(
	    	        motorBase + " AND u.currentStatus = 26",
	    	        cattleBase + " AND u.currentStatus = 26",
	    	        fullName, branchId, assignedCompanyGenIds,
	    	        isRole008, selectedCompanyGenId
	    	);

	    	long pending = getInsurerMergedCount(
	    	        motorBase + " AND u.currentStatus NOT IN (26,30)",
	    	        cattleBase + " AND u.currentStatus NOT IN (26,30)",
	    	        fullName, branchId, assignedCompanyGenIds,
	    	        isRole008, selectedCompanyGenId
	    	);

	    	long totalToday = getInsurerMergedCount(
	    	        motorBase + " AND u.createdDate >= :start AND u.createdDate < :end",
	    	        cattleBase + " AND u.createdDtm >= :start AND u.createdDtm < :end",
	    	        fullName, branchId, assignedCompanyGenIds,
	    	        isRole008, selectedCompanyGenId,
	    	        startOfToday, startOfTomorrow
	    	);

	    	long totalGlobalCount = getInsurerMergedCount(
	    	        motorBase,
	    	        cattleBase,
	    	        fullName, branchId, assignedCompanyGenIds,
	    	        isRole008, selectedCompanyGenId
	    	);

	    	long motorCount = getInsurerMotorCount(
	    	        motorBase,
	    	        fullName,
	    	        branchId,
	    	        assignedCompanyGenIds,
	    	        isRole008,
	    	        selectedCompanyGenId
	    	);
	        Map<String, Long> counts = new HashMap<>();
	        counts.put("cancelled_count", cancelled);
	        counts.put("closed_count", closed);
	        counts.put("pending_count", pending);
	        counts.put("today_count", totalToday);
	        
	        counts.put("all_count", totalGlobalCount); 
	        counts.put("motor_count", motorCount);

	        response.setData(counts);
	        response.setHttpStatus(HttpStatus.OK);
	        response.setMessage("Data found");

	    } catch (Exception e) {
	        log.error("Error in dashboardRequestStatus: " + e.getMessage());
	        response.setMessage("Error: " + e.getLocalizedMessage());
	    }
	    return response;
	}


	private long getInsurerMergedCount(
	        String motorSubQuery,
	        String cattleSubQuery,
	        String fullName,
	        String branchId,
	        List<String> assignedCompanyGenIds,
	        boolean isRole008,
	        String selectedCompanyGenId,
	        Object... times) {

    Query motorQuery = entityManager.createQuery(
        "SELECT COUNT(u) FROM UserSurveyorBasicDetails u " + motorSubQuery
    );

    Query cattleQuery = entityManager.createQuery(
        "SELECT COUNT(u) FROM CattleIntimationDetails u " + cattleSubQuery
    );
    
    if (isRole008
            && selectedCompanyGenId != null
            && !selectedCompanyGenId.trim().isEmpty()
            && !"null".equalsIgnoreCase(selectedCompanyGenId.trim())) {

        motorQuery.setParameter(
                "selectedCompanyGenId",
                selectedCompanyGenId.trim()
        );

        cattleQuery.setParameter(
                "selectedCompanyGenId",
                selectedCompanyGenId.trim()
        );
    }

    if (!isRole008) {

        motorQuery.setParameter("assignedCompanyGenIds", assignedCompanyGenIds);
        cattleQuery.setParameter("assignedCompanyGenIds", assignedCompanyGenIds);

        if (fullName != null
                && !fullName.trim().isEmpty()
                && !"null".equalsIgnoreCase(fullName.trim())) {

            motorQuery.setParameter("fullName", fullName.trim());
            cattleQuery.setParameter("fullName", fullName.trim());
        }
    }

    if (branchId != null
            && !branchId.trim().isEmpty()
            && !"null".equalsIgnoreCase(branchId.trim())) {

        motorQuery.setParameter("branchId", branchId.trim());
        cattleQuery.setParameter("branchId", branchId.trim());
    }

    if (times.length > 0) {
        motorQuery.setParameter("start", times[0]);
        motorQuery.setParameter("end", times[1]);

        cattleQuery.setParameter("start", times[0]);
        cattleQuery.setParameter("end", times[1]);
    }

    long motorCount =
        ((Number) motorQuery.getSingleResult()).longValue();

    long cattleCount =
        ((Number) cattleQuery.getSingleResult()).longValue();

    return motorCount + cattleCount;
}

	private long getInsurerMotorCount(
	        String motorSubQuery,
	        String fullName,
	        String branchId,
	        List<String> assignedCompanyGenIds,
	        boolean isRole008,
	        String selectedCompanyGenId) {

    Query query = entityManager.createQuery(
        "SELECT COUNT(u) FROM UserSurveyorBasicDetails u " + motorSubQuery
    );
    
    if (isRole008
            && selectedCompanyGenId != null
            && !selectedCompanyGenId.trim().isEmpty()
            && !"null".equalsIgnoreCase(selectedCompanyGenId.trim())) {

        query.setParameter(
                "selectedCompanyGenId",
                selectedCompanyGenId.trim()
        );
    }

    if (!isRole008) {

        query.setParameter("assignedCompanyGenIds", assignedCompanyGenIds);

        if (fullName != null
                && !fullName.trim().isEmpty()
                && !"null".equalsIgnoreCase(fullName.trim())) {

            query.setParameter("fullName", fullName.trim());
        }
    }

    if (branchId != null
            && !branchId.trim().isEmpty()
            && !"null".equalsIgnoreCase(branchId.trim())) {

        query.setParameter("branchId", branchId.trim());
    }

    return ((Number) query.getSingleResult()).longValue();
}



}
