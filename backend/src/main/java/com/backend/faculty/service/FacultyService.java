package com.backend.faculty.service;

import java.util.List;

import com.backend.faculty.dto.ChangePasswordRequest;
import com.backend.faculty.dto.DeleteManyFacultyRequest;
import com.backend.faculty.dto.FacultyProfileResponse;
import com.backend.faculty.dto.FacultyProfileUpdateRequest;
import com.backend.faculty.dto.FacultyRequest;
import com.backend.faculty.dto.FacultyResponse;
import com.backend.faculty.dto.FacultyStatusRequest;
import com.backend.faculty.dto.FacultyUpdateRequest;


public interface FacultyService {


    /*
     * Department Faculty Management
     */

    FacultyResponse createFaculty(
            FacultyRequest request
    );


    List<FacultyResponse> getAllFaculties();


    FacultyResponse getFacultyById(
            Long id
    );


    FacultyResponse updateFaculty(
            Long id,
            FacultyUpdateRequest request
    );


    void changeFacultyStatus(
            Long id,
            FacultyStatusRequest request
    );


    void changeFacultyPassword(
            Long id,
            ChangePasswordRequest request
    );


    void deleteFaculty(
            Long id
    );


    void deleteFaculties(
            DeleteManyFacultyRequest request
    );



    /*
     * Faculty Self Profile
     */

    FacultyProfileResponse getMyProfile();


    FacultyProfileResponse updateMyProfile(
            FacultyProfileUpdateRequest request
    );


    void changePassword(
            ChangePasswordRequest request
    );

}