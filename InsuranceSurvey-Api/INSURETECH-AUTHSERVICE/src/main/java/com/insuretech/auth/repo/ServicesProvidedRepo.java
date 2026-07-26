package com.insuretech.auth.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.ServicesProvided;

@Repository
public interface ServicesProvidedRepo extends JpaRepository<ServicesProvided,Long>{

}
