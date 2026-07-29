package com.backend.faculty.service;


import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


import com.backend.auth.security.CurrentUser;
import com.backend.department.entity.Department;
import com.backend.department.repository.DepartmentRepository;

import com.backend.exception.DuplicateResourceException;
import com.backend.exception.ResourceNotFoundException;


import com.backend.faculty.dto.ChangePasswordRequest;
import com.backend.faculty.dto.DeleteManyFacultyRequest;
import com.backend.faculty.dto.FacultyProfileResponse;
import com.backend.faculty.dto.FacultyProfileUpdateRequest;
import com.backend.faculty.dto.FacultyRequest;
import com.backend.faculty.dto.FacultyResponse;
import com.backend.faculty.dto.FacultyStatusRequest;
import com.backend.faculty.dto.FacultyUpdateRequest;


import com.backend.faculty.entity.Faculty;
import com.backend.faculty.repository.FacultyRepository;



@Service
public class FacultyServiceImpl implements FacultyService {


    private final FacultyRepository facultyRepository;

    private final DepartmentRepository departmentRepository;

    private final PasswordEncoder passwordEncoder;



    public FacultyServiceImpl(
            FacultyRepository facultyRepository,
            DepartmentRepository departmentRepository,
            PasswordEncoder passwordEncoder
    ){

        this.facultyRepository = facultyRepository;
        this.departmentRepository = departmentRepository;
        this.passwordEncoder = passwordEncoder;

    }





    private Department getCurrentDepartment(){


        String departmentId =
                CurrentUser.getUsername();



        return departmentRepository
                .findByDepartmentId(departmentId)
                .orElseThrow(
                        () -> new ResourceNotFoundException(
                                "Department not found"
                        )
                );

    }

    private Department resolveDepartment(String departmentId) {
        if (departmentId != null && !departmentId.isBlank()) {
            return departmentRepository
                    .findByDepartmentId(departmentId)
                    .or(() -> {
                        try {
                            Long id = Long.parseLong(departmentId);
                            return departmentRepository.findById(id);
                        } catch (Exception e) {
                            return java.util.Optional.empty();
                        }
                    })
                    .orElseGet(() -> departmentRepository.findAll().stream().findFirst().orElseThrow(
                            () -> new ResourceNotFoundException("Department not found")
                    ));
        }

        return getCurrentDepartment();
    }





    @Override
    public FacultyResponse createFaculty(
            FacultyRequest request
    ){


        if(facultyRepository.existsByFacultyId(
                request.getFacultyId()
        )){

            throw new DuplicateResourceException(
                    "Faculty ID already exists."
            );

        }



        if(facultyRepository.existsByEmail(
                request.getEmail()
        )){

            throw new DuplicateResourceException(
                    "Faculty email already exists."
            );

        }




        Department department =
                resolveDepartment(request.getDepartmentId());




        Faculty faculty = new Faculty();



        faculty.setFacultyId(
                request.getFacultyId()
        );


        faculty.setName(
                request.getName()
        );


        faculty.setEmail(
                request.getEmail()
        );


        faculty.setMobileNumber(
                request.getMobileNumber()
        );


        faculty.setPassword(
                passwordEncoder.encode(
                        request.getPassword()
                )
        );


        faculty.setDepartment(
                department
        );




        Faculty savedFaculty =
                facultyRepository.save(
                        faculty
                );




        return FacultyResponse.fromEntity(
                savedFaculty
        );

    }







    @Override
    public List<FacultyResponse> getAllFaculties(){


        Department department =
                getCurrentDepartment();



        return facultyRepository
                .findByDepartment(department)
                .stream()
                .map(FacultyResponse::fromEntity)
                .toList();

    }







    @Override
    public FacultyResponse getFacultyById(
            Long id
    ){


        Department department =
                getCurrentDepartment();



        Faculty faculty =
                facultyRepository
                .findByIdAndDepartment(
                        id,
                        department
                )
                .orElseThrow(
                        () -> new ResourceNotFoundException(
                                "Faculty not found"
                        )
                );



        return FacultyResponse.fromEntity(
                faculty
        );

    }







    @Override
    public FacultyProfileResponse getMyProfile() {
        String facultyId = CurrentUser.getUsername();

        Faculty faculty = facultyRepository
                .findByFacultyId(facultyId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Faculty not found"
                ));

        return FacultyProfileResponse.fromEntity(faculty);
    }






    @Override
    public FacultyProfileResponse updateMyProfile(
            FacultyProfileUpdateRequest request
    ){
        String facultyId = CurrentUser.getUsername();

        Faculty faculty = facultyRepository
                .findByFacultyId(facultyId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Faculty not found"
                ));

        if (request.getEmail() != null && !request.getEmail().equals(faculty.getEmail())) {
            if (facultyRepository.existsByEmail(request.getEmail())) {
                throw new DuplicateResourceException("Faculty email already exists.");
            }
            faculty.setEmail(request.getEmail());
        }

        if (request.getName() != null) {
            faculty.setName(request.getName());
        }

        if (request.getMobileNumber() != null) {
            faculty.setMobileNumber(request.getMobileNumber());
        }

        if (request.getDepartmentId() != null && !request.getDepartmentId().isBlank()) {
            Department department = resolveDepartment(request.getDepartmentId());
            faculty.setDepartment(department);
        }

        Faculty saved = facultyRepository.save(faculty);
        return FacultyProfileResponse.fromEntity(saved);
    }






    @Override
    public void changePassword(
            ChangePasswordRequest request
    ){
        String facultyId = CurrentUser.getUsername();

        Faculty faculty = facultyRepository
                .findByFacultyId(facultyId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Faculty not found"
                ));

        if (!passwordEncoder.matches(request.getOldPassword(), faculty.getPassword())) {
            throw new RuntimeException("Invalid current password.");
        }

        faculty.setPassword(passwordEncoder.encode(request.getNewPassword()));
        facultyRepository.save(faculty);
    }






    @Override
    public FacultyResponse updateFaculty(
            Long id,
            FacultyUpdateRequest request
    ){

        throw new UnsupportedOperationException(
                "Not implemented yet"
        );

    }







    @Override
    public void changeFacultyStatus(
            Long id,
            FacultyStatusRequest request
    ){

        throw new UnsupportedOperationException(
                "Not implemented yet"
        );

    }







    @Override
    public void changeFacultyPassword(
            Long id,
            ChangePasswordRequest request
    ){

        throw new UnsupportedOperationException(
                "Not implemented yet"
        );

    }






    @Override
    public void deleteFaculty(
            Long id
    ){

        throw new UnsupportedOperationException(
                "Not implemented yet"
        );

    }






    @Override
    public void deleteFaculties(
            DeleteManyFacultyRequest request
    ){

        throw new UnsupportedOperationException(
                "Not implemented yet"
        );

    }


}