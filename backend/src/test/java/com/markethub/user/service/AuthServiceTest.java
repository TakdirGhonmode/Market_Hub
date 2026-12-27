package com.markethub.user.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.markethub.common.exception.ApiException;
import com.markethub.security.jwt.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.markethub.user.dto.UserDtos;
import com.markethub.user.entity.User;
import com.markethub.user.enums.Role;
import com.markethub.user.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {
    @Mock UserRepository users;
    @Mock PasswordEncoder encoder;
    @Mock AuthenticationManager authManager;
    @Mock JwtService jwt;
    @InjectMocks AuthService service;

    @Test
    void registerEncodesPasswordAndDefaultsToCustomer() {
        when(encoder.encode("password123")).thenReturn("hashed");
        when(users.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
        var view = service.register(new UserDtos.Register("Asha", "Asha@Example.com", "password123"));
        assertEquals(Role.CUSTOMER, view.role());
        assertEquals("asha@example.com", view.email());
    }

    @Test
    void duplicateEmailIsRejected() {
        when(users.existsByEmail("asha@example.com")).thenReturn(true);
        assertThrows(ApiException.class,
                () -> service.register(new UserDtos.Register("Asha", "asha@example.com", "password123")));
        verify(users, never()).save(any());
    }
}
