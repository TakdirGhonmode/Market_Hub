package com.markethub.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import com.markethub.user.entity.SellerProfile;
import com.markethub.user.entity.User;
import com.markethub.user.enums.Role;
import com.markethub.user.enums.SellerStatus;

public final class UserDtos {
    private UserDtos() { }

    public record Register(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Email @Size(max = 150) String email,
            @NotBlank @Size(min = 8, max = 72) String password) { }

    public record Login(@NotBlank @Email String email, @NotBlank String password) { }

    public record UpdateProfile(@NotBlank @Size(max = 100) String name) { }

    public record UserView(Long id, String name, String email, Role role, boolean enabled) {
        public static UserView of(User u) {
            return new UserView(u.getId(), u.getName(), u.getEmail(), u.getRole(), u.isEnabled());
        }
    }

    public record AuthResponse(String token, UserView user) { }

    public record SellerApply(@NotBlank @Size(max = 120) String storeName, @Size(max = 1000) String description) { }

    public record SellerView(Long id, Long userId, String storeName, String description, SellerStatus status) {
        public static SellerView of(SellerProfile s) {
            return new SellerView(s.getId(), s.getUser().getId(), s.getStoreName(), s.getDescription(), s.getStatus());
        }
    }
}
