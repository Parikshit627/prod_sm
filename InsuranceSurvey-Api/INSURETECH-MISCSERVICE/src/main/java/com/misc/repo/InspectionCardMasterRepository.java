package com.misc.repo;


import com.misc.entity.InspectionCardMaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface InspectionCardMasterRepository extends JpaRepository<InspectionCardMaster, Long> {
    // Fetches active cards filtered by cardType
    List<InspectionCardMaster> findByCardTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc(String cardType);;
    
}