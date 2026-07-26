package com.insuretech.auth.entity;

import java.io.Serializable;
import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.NamedQuery;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "guest_user_details", schema = "insuredb")
@NamedQuery(name="GuestUserDetails.findAll", query="SELECT a FROM GuestUserDetails a")
public class GuestUserDetails implements Serializable {
	private static final long serialVersionUID = 1L;

	 @Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long id;

	    @Column(nullable = false, unique = true)
	    private String email;

	    @Column(nullable = false, unique = true)
	    private String mobile;

	    @Column()
	    private String password;

	    private long count;

	    @Column(name = "vehicle_no")
	    private String vehicleNo;
	    
		private Timestamp createdDate;
		private Timestamp updatedDate;
		
	    private String companyName;



}