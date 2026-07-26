package com.insuretech.auth.repo;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.insuretech.auth.entity.GuestUserDetails;
import com.insuretech.auth.entity.Registered;

public interface GuestUserRepo extends JpaRepository<GuestUserDetails, Long> {

//    Optional<GuestUserDetails> findByEmailAndMobile(String email, String mobile);

	Optional<GuestUserDetails> findByEmail(String email);

	Optional<GuestUserDetails> findByEmailOrMobile(String email, String mobile);

	Optional<GuestUserDetails> findByEmailAndMobile(String userName, String valueOf);

}
