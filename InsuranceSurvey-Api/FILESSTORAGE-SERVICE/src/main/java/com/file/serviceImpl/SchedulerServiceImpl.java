package com.file.serviceImpl;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.file.entity.AsyncFileDetails;
import com.file.service.SchedulerService;

@Service
public class SchedulerServiceImpl extends AbstractMasterRepository implements SchedulerService {
    
	Logger log = LoggerFactory.getLogger(SchedulerServiceImpl.class);
	
	@Autowired
	AsyncFileProcessor asyncFileProcessor;
	
	@Value("${BASE_DELAY_SECONDS}")
	private Integer BASE_DELAY_SECONDS;
	@Value("${MAX_DELAY_SECONDS}")
	private Integer MAX_DELAY_SECONDS;
	@Value("${MAX_RETRIES}")
	private Integer MAX_RETRIES;
	
	@Scheduled(fixedDelay = 120000) // every 1 minute
	public void retryFailedJobs() {
		String methodName = "retryFailedJobs";
		
		log.info("Request : Scheduler --  upload files By asyncFileGenId : Method : {} Class : {}", methodName,
				this.getClass());

	    List<AsyncFileDetails> jobs =
	        asyncFileDetailsRepo.findRetryableJobsWithBackoff(MAX_RETRIES, Timestamp.from(Instant.now().minusSeconds(60)));

	    for (AsyncFileDetails job : jobs) {
	    	
	    	log.info("Request : Scheduler job picked --  upload files By asyncFileGenId : {} Method : {} Class : {}",job.getAsyncFileGenId(), methodName,
					this.getClass());

	        long delay = calculateBackoff(job.getRetryCount());

	        if (!isBackoffElapsed(job, delay)) continue;

	        asyncFileProcessor.processAsyncJob(job.getAsyncFileGenId());
	        
	        log.info("Response : Scheduler job completed --  upload files By asyncFileGenId : {} Method : {} Class : {}",job.getAsyncFileGenId(), methodName,
					this.getClass());
	    }
	}
	
	private long calculateBackoff(int retryCount) {
	    long delaySeconds = BASE_DELAY_SECONDS * (1L << retryCount);
	    return Math.min(delaySeconds, MAX_DELAY_SECONDS) * 1000;
	}

	
	private boolean isBackoffElapsed(AsyncFileDetails job, long backoffMillis) {

	    if (job.getLastAttemptTime() == null) {
	        return true;
	    }

	    long nextAllowedTime =
	            job.getLastAttemptTime().getTime() + backoffMillis;

	    return System.currentTimeMillis() >= nextAllowedTime;
	}



}
