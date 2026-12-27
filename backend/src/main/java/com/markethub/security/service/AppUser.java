package com.markethub.security.service;

import com.markethub.user.enums.Role;
import com.markethub.user.entity.User;
import java.util.Collection;
import java.util.List;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

public record AppUser(Long id, String email, String password, Role role, boolean enabled) implements UserDetails {
    public static AppUser of(User u) {
        return new AppUser(u.getId(), u.getEmail(), u.getPassword(), u.getRole(), u.isEnabled());
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public String getPassword() {
        return password;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }
}
