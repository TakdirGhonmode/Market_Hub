package com.markethub.user.service;

import com.markethub.common.exception.ApiException;
import com.markethub.security.jwt.JwtService;
import com.markethub.user.dto.UserDtos.AuthResponse;
import com.markethub.user.dto.UserDtos.Login;
import com.markethub.user.dto.UserDtos.Register;
import com.markethub.user.dto.UserDtos.UserView;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.markethub.user.entity.User;
import com.markethub.user.enums.Role;
import com.markethub.user.repository.UserRepository;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authManager;
    private final JwtService jwt;

    @Transactional
    public UserView register(Register r) {
        String email = r.email().trim().toLowerCase(Locale.ROOT);
        if (users.existsByEmail(email)) {
            throw ApiException.conflict("Email already registered");
        }
        User u = new User();
        u.setName(r.name().trim());
        u.setEmail(email);
        u.setPassword(encoder.encode(r.password()));
        u.setRole(Role.CUSTOMER);
        return UserView.of(users.save(u));
    }

    public AuthResponse login(Login r) {
        String email = r.email().trim().toLowerCase(Locale.ROOT);
        authManager.authenticate(new UsernamePasswordAuthenticationToken(email, r.password()));
        User u = users.findByEmail(email).orElseThrow();
        return new AuthResponse(jwt.create(email), UserView.of(u));
    }
}
