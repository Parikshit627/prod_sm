package com.insuretech.survey.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.survey.entity.UserViewStatus;

@Repository
public interface UserViewStatusRepo extends JpaRepository<UserViewStatus, Integer> {

	UserViewStatus findByDescription(String string);

	UserViewStatus findByStatusId(int int1);
}