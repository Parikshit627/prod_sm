package com.insuretech.auth.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.insuretech.auth.entity.CommonInfo;

public interface CommonInfoRepo extends JpaRepository<CommonInfo, Long> {
	@Query("SELECT a.totalDownloads FROM CommonInfo a WHERE a.genId = 1")
	Long getTotalDownloads();
	
	List<CommonInfo> findAll();

}