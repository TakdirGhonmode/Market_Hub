package com.markethub.config;

import com.markethub.user.enums.Role;
import com.markethub.user.entity.User;
import com.markethub.user.repository.UserRepository;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminBootstrap implements ApplicationRunner {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final String email;
    private final String password;

    public AdminBootstrap(
            UserRepository users,
            PasswordEncoder encoder,
            @Value("${app.admin.email:}") String email,
            @Value("${app.admin.password:}") String password) {
        this.users = users;
        this.encoder = encoder;
        this.email = email.trim().toLowerCase(Locale.ROOT);
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        String trimmedPassword = password.trim();
        if (email.isBlank() || trimmedPassword.isBlank()) {
            return;
        }
        String upper = trimmedPassword.toUpperCase(Locale.ROOT);
        if (upper.startsWith("REPLACE_") || upper.startsWith("CHANGE_")
                || upper.startsWith("REPLACE-") || upper.startsWith("CHANGE-")
                || upper.contains("YOUR_ADMIN_PASSWORD")) {
            throw new IllegalStateException(
                    "ADMIN_PASSWORD must not use a placeholder value. Set a strong value in set-env.ps1 or leave it blank to skip admin bootstrap.");
        }
        if (trimmedPassword.length() < 8) {
            throw new IllegalStateException("ADMIN_PASSWORD must be at least 8 characters when admin bootstrap is enabled");
        }
        if (users.existsByEmail(email)) {
            return;
        }
        User u = new User();
        u.setName("Administrator");
        u.setEmail(email);
        u.setPassword(encoder.encode(trimmedPassword));
        u.setRole(Role.ADMIN);
        users.save(u);
    }
}
