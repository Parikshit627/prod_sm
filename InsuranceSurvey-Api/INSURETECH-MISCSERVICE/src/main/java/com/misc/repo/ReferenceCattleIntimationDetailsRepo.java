
package com.misc.repo;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.misc.entity.ReferenceCattleIntimationDetails;

@Repository
public interface ReferenceCattleIntimationDetailsRepo
        extends JpaRepository<ReferenceCattleIntimationDetails, Long> {
    //kishore
    // Existing methods - keep for backward compatibility
    int countByParentCattleIntimationGenId(Long parentCattleIntimationGenId);

    List<ReferenceCattleIntimationDetails> findByParentCattleIntimationGenId(
            Long parentCattleIntimationGenId);

    List<ReferenceCattleIntimationDetails> findByParentCattleIntimationGenIdAndCurrentStatus(
            Long parentCattleIntimationGenId, Integer currentStatus);

    int countByParentCattleIntimationGenIdAndCurrentStatus(
            Long parentCattleIntimationGenId, Integer currentStatus);


    // Product-wise methods

    // Get records by parent and product
    List<ReferenceCattleIntimationDetails>
    findByParentCattleIntimationGenIdAndProductType(
            Long parentCattleIntimationGenId, String productType);

    // Get active records by parent and product
    List<ReferenceCattleIntimationDetails>
    findByParentCattleIntimationGenIdAndCurrentStatusAndProductType(
            Long parentCattleIntimationGenId,
            Integer currentStatus,
            String productType);

    // Count records by parent and product
    int countByParentCattleIntimationGenIdAndProductType(
            Long parentCattleIntimationGenId, String productType);

    // Count active records by parent and product
    int countByParentCattleIntimationGenIdAndCurrentStatusAndProductType(
            Long parentCattleIntimationGenId,
            Integer currentStatus,
            String productType);

    // Find a specific temporary reference with parent, product and status validation
    Optional<ReferenceCattleIntimationDetails>
    findByTempRefGenIdAndParentCattleIntimationGenIdAndProductTypeAndCurrentStatus(
            Long tempRefGenId,
            Long parentCattleIntimationGenId,
            String productType,
            Integer currentStatus);
}
