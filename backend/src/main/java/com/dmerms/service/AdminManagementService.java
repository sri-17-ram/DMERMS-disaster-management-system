package com.dmerms.service;

import com.dmerms.dto.UserDto;
import com.dmerms.entity.User;
import com.dmerms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminManagementService {
    private final UserRepository userRepository;

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserDto::from)
                .collect(Collectors.toList());
    }

    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        return UserDto.from(user);
    }

    @Transactional
    public UserDto updateUserRole(Long id, User.Role role) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole(role);
        return UserDto.from(userRepository.save(user));
    }

    @Transactional
    public UserDto enableUser(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setEnabled(true);
        return UserDto.from(userRepository.save(user));
    }

    @Transactional
    public UserDto disableUser(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setEnabled(false);
        return UserDto.from(userRepository.save(user));
    }

    private final UserService userService;

    @Transactional
    public void deleteUser(Long id, String currentEmail) {
        userService.deleteUser(id, currentEmail);
    }
}
