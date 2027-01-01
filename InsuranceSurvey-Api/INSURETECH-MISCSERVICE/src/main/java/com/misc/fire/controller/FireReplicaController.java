package com.misc.fire.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.misc.fire.service.FireReplicaService;
import com.misc.fire.model.FireReplicaRequest;
import com.misc.model.ResponseModel;

@RestController
@RequestMapping("/fire/replica")
public class FireReplicaController {

    @Autowired
    private FireReplicaService fireReplicaService;

    @PostMapping("/createTempReplica")
    public ResponseModel createTempReplica(@RequestBody FireReplicaRequest request) {
        return fireReplicaService.createTempReplica(request);
    }

    @GetMapping("/getTempReplicas")
    public ResponseModel getTempReplicas(@RequestParam Long parentIntimationGenId) {
        return fireReplicaService.getTempReplicas(parentIntimationGenId);
    }

    @PostMapping("/replicate")
    public ResponseModel replicate(@RequestBody FireReplicaRequest request) {
        return fireReplicaService.replicate(request);
    }

    /** Backward-compatible alias used by the current Fire intimation UI. */
    @PostMapping("/replicateFireRequest")
    public ResponseModel replicateFireRequest(@RequestBody FireReplicaRequest request) {
        return fireReplicaService.replicate(request);
    }

    @PostMapping("/create")
    public ResponseModel create(@RequestBody FireReplicaRequest request) {
        return fireReplicaService.createTempReplica(request);
    }

    @GetMapping("/list")
    public ResponseModel list(@RequestParam Long parentIntimationGenId) {
        return fireReplicaService.getTempReplicas(parentIntimationGenId);
    }

    @PostMapping("/apply")
    public ResponseModel apply(@RequestBody FireReplicaRequest request) {
        return fireReplicaService.replicate(request);
    }
}



