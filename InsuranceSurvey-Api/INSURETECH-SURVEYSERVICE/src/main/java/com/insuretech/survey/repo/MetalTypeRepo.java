package com.insuretech.survey.repo;

import java.util.List;
import java.util.Map;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.MetalType;

@Repository
public interface MetalTypeRepo extends JpaRepository<MetalType,Long>{

	MetalType findByCode(String metalCode);

	@Query("SELECT m.code FROM MetalType m")
	List<String> findAllCode();
	
	@Query("SELECT m.code as type , m.materialType as dep FROM MetalType m where m.code !='M'")
	List<Map<String,String>> findAllMetalType();


	
	
	
	
}
