package com.misc.fire.service;

import com.misc.fire.model.FireReplicaRequest;
import com.misc.model.ResponseModel;

public interface FireReplicaService {

    ResponseModel createTempReplica(FireReplicaRequest request);

    ResponseModel getTempReplicas(Long parentIntimationGenId);

    ResponseModel replicate(FireReplicaRequest request);
}
