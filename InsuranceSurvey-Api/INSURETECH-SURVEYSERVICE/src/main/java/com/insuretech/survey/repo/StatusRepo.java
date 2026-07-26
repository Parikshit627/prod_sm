package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.Status;

@Repository
public interface StatusRepo extends JpaRepository<Status, Integer> {

	Status findByDescription(String string);

	Status findByStatusId(int int1);
}
