package com.misc.repo;



import com.misc.entity.InspectionMasterCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MarineControlCardRepository extends JpaRepository<InspectionMasterCard, Long> {
    
    // For fetching Master Templates 
    List<InspectionMasterCard> findByCardTypeIgnoreCaseAndInspectionGenIdIsNullAndIsActiveTrue(String cardType);
    
    
    // For fetching specific claim snapshot workspace data
    List<InspectionMasterCard> findByInspectionGenIdAndCardTypeIgnoreCase(Long inspectionGenId, String cardType);
    
    // For clearing previous snapshots before executing updates
    void deleteByInspectionGenId(Long inspectionGenId);

    boolean existsByCardTypeIgnoreCaseAndInspectionGenIdIsNull(String cardType);
}