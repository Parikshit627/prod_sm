package com.misc.repo;



import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.misc.entity.ReferenceCattleIntimationDetails;

@Repository
public interface ReferenceCattleIntimationDetailsRepo extends JpaRepository<ReferenceCattleIntimationDetails, Long> {

    //kishore
	// Used to count how many temp replicas already exist for this parent
    int countByParentCattleIntimationGenId(Long parentCattleIntimationGenId);

    List<ReferenceCattleIntimationDetails> findByParentCattleIntimationGenId(Long parentCattleIntimationGenId);
    
    List<ReferenceCattleIntimationDetails> findByParentCattleIntimationGenIdAndCurrentStatus(Long parentCattleIntimationGenId, Integer currentStatus);
    
    int countByParentCattleIntimationGenIdAndCurrentStatus( Long parentCattleIntimationGenId, Integer currentStatus);
}