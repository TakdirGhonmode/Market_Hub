package com.markethub.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.markethub.user.enums.Role;
import com.markethub.user.entity.User;
import com.markethub.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class AdminBootstrapTest {
    @Mock UserRepository users;
    @Mock PasswordEncoder encoder;

    @Test
    void blankPasswordSkipsBootstrap() {
        new AdminBootstrap(users, encoder, "admin@markethub.local", "   ").run(new DefaultApplicationArguments());
        verifyNoInteractions(users, encoder);
    }

    @Test
    void placeholderOrShortTrimmedPasswordThrows() {
        var placeholder = new AdminBootstrap(users, encoder, "admin@markethub.local", "CHANGE_TO_YOUR_ADMIN_PASSWORD");
        assertThrows(IllegalStateException.class, () -> placeholder.run(new DefaultApplicationArguments()));

        var hyphenPlaceholder = new AdminBootstrap(users, encoder, "admin@markethub.local", "change-me-admin");
        assertThrows(IllegalStateException.class, () -> hyphenPlaceholder.run(new DefaultApplicationArguments()));

        var paddedShort = new AdminBootstrap(users, encoder, "admin@markethub.local", "   abc123   ");
        assertThrows(IllegalStateException.class, () -> paddedShort.run(new DefaultApplicationArguments()));
    }

    @Test
    void createsAdminWhenMissingAndSkipsWhenExisting() {
        when(users.existsByEmail("admin@markethub.local")).thenReturn(false);
        when(encoder.encode("strong-pass-123")).thenReturn("hashed");
        new AdminBootstrap(users, encoder, "ADMIN@MARKETHUB.LOCAL", "  strong-pass-123  ")
                .run(new DefaultApplicationArguments());
        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(users).save(captor.capture());
        assertEquals(Role.ADMIN, captor.getValue().getRole());
        assertEquals("admin@markethub.local", captor.getValue().getEmail());
        assertEquals("hashed", captor.getValue().getPassword());

        reset(users, encoder);
        when(users.existsByEmail("admin@markethub.local")).thenReturn(true);
        new AdminBootstrap(users, encoder, "admin@markethub.local", "strong-pass-123")
                .run(new DefaultApplicationArguments());
        verify(users, never()).save(any());
    }
}
