package com.misc.common.service;

import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.Calendar;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.misc.entity.ReferenceNoCounter;
import com.misc.repo.ReferenceNoCounterRepo;

/**
 * Single reference-number generator for every miscellaneous module
 * (motor, cattle, marine, fire, engineering). The same counter row and
 * format are used from intimation creation onwards so the main dashboard
 * always receives one common reference series.
 */
@Service
public class MiscReferenceNumberService {

    private static final Logger log = LoggerFactory.getLogger(MiscReferenceNumberService.class);

    @Autowired
    private ReferenceNoCounterRepo referenceNoCounterRepo;

    /**
     * Generates {@code regCode/regAbbreviation/YYYY-YY/0N} and advances the
     * company counter. This mirrors the long-standing Cattle/Engineering
     * implementation so existing reference numbers remain consistent.
     */
    public String generateReferenceNumber(String companyGenId, String regCode, String updatedBy) {
        LocalDate today = LocalDate.now();
        int startYear;
        int endYear;
        if (today.getMonthValue() >= 4) {
            startYear = today.getYear();
            endYear = today.getYear() + 1;
        } else {
            startYear = today.getYear() - 1;
            endYear = today.getYear();
        }
        String financialYear = startYear + "-" + String.format("%02d", endYear % 100);

        ReferenceNoCounter counter = referenceNoCounterRepo.findByCreatedBy(companyGenId);
        if (counter == null) {
            log.error("No reference counter configured for companyGenId {} (regCode {})", companyGenId, regCode);
            return "";
        }

        Calendar calendar = Calendar.getInstance();
        int currentYear = calendar.get(Calendar.YEAR);
        Timestamp march31End = Timestamp.valueOf(currentYear + "-03-31 23:59:59");
        Timestamp now = new Timestamp(System.currentTimeMillis());

        if (counter.getUpdatedDtm() != null
                && !counter.getUpdatedDtm().after(march31End)
                && now.after(march31End)) {
            counter.setCounter(1);
        } else {
            counter.setCounter(counter.getCounter() + 1);
        }
        counter.setUpdatedDtm(now);
        counter.setUpdatedBy(updatedBy != null ? updatedBy : companyGenId);
        referenceNoCounterRepo.save(counter);

        return counter.getRegCode() + "/" + counter.getRegAbbreviation() + "/"
                + financialYear + "/0" + counter.getCounter();
    }
}
