package com.insuretech.auth.repo;

import org.springframework.data.jpa.repository.JpaRepository;

import com.insuretech.auth.entity.Status;

public interface StatusRepo extends JpaRepository<Status, Integer> {

	Status findByDescription(String string);

	Status findByStatusId(int int1);
}
