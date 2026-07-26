package com.insuretech.auth.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.insuretech.auth.entity.Registered;

public interface RegisteredRepo extends JpaRepository<Registered, Long> {

	Registered findByEmailId(String emailId);

	Registered findByPhoneNo(long phoneNo);

	Registered findByUserName(String userName);

	Registered findByUserNameAndCompanyRegGenId(String userName, String companyRegGenId );
	
	List<Registered> findByRegAbbreviationIgnoreCase(String regAbbreviation);
	
	Registered findByRegCodeAndCompanyRegGenId(String regCode,String companyGenId);

	Optional<Registered> findByUserNameAndPanNumberAndPhoneNoAndProfessionalType(String userName, String panNumber, long phoneNo,String userType);


}
