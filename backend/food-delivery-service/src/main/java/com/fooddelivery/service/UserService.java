package com.fooddelivery.service;

import com.fooddelivery.dto.request.UpdateProfileRequest;
import com.fooddelivery.entity.User;
import com.fooddelivery.exception.BusinessException;
import com.fooddelivery.exception.ResourceNotFoundException;
import com.fooddelivery.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final UserRepository userRepository;

    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    public User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
    }

    public User updateUser(Long id, User userData) {
        User user = findById(id);
        
        if (userData.getFullName() != null) {
            user.setFullName(userData.getFullName());
        }
        if (userData.getPhone() != null) {
            user.setPhone(userData.getPhone());
        }
        if (userData.getAddress() != null) {
            user.setAddress(userData.getAddress());
        }
        
        user = userRepository.save(user);
        log.info("User updated: {}", user.getId());
        
        return user;
    }

    public User updateProfile(Long userId, UpdateProfileRequest request) {
        log.info("Updating profile for user: {}", userId);
        User user = findById(userId);
        
        // Check if email is being changed and if it's already taken by another user
        if (!user.getEmail().equals(request.getEmail())) {
            if (userRepository.findByEmail(request.getEmail()).isPresent()) {
                throw new BusinessException("Email already exists");
            }
            user.setEmail(request.getEmail());
        }
        
        // Update profile fields
        user.setFullName(request.getFullName());
        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress());
        
        user = userRepository.save(user);
        log.info("Profile updated successfully for user: {}", userId);
        
        return user;
    }
}

