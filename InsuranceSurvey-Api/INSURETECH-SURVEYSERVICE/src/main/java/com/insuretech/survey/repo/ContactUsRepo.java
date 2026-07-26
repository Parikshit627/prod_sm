package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.insuretech.survey.entity.ContactUs;

@Repository
public interface ContactUsRepo extends JpaRepository<ContactUs,Long>{

}
