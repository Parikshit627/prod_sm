
package com.insuretech.auth.repo;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.insuretech.auth.entity.CompanyBankAccount;

@Repository
public interface CompanyBankAccountRepo
        extends JpaRepository<CompanyBankAccount, Long> {

    List<CompanyBankAccount> findByCompanyGenId(String companyGenId);

    void deleteByCompanyGenId(String companyGenId);
}
