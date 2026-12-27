package com.markethub.user.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import com.markethub.common.exception.ApiException;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import com.markethub.user.dto.UserDtos;
import com.markethub.user.entity.SellerProfile;
import com.markethub.user.entity.User;
import com.markethub.user.enums.Role;
import com.markethub.user.enums.SellerStatus;
import com.markethub.user.repository.SellerProfileRepository;
import com.markethub.user.repository.UserRepository;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {
    @Mock UserRepository users;
    @Mock SellerProfileRepository sellers;
    @InjectMocks UserService service;

    @Test
    void adminCannotDisableSelf() {
        assertThrows(ApiException.class, () -> service.setEnabled(1L, 1L, false));
        verifyNoInteractions(users);
    }

    @Test
    void customerAppliesForSellerAndDuplicateStoreIsRejected() {
        User u = new User();
        u.setId(10L);
        u.setRole(Role.CUSTOMER);
        when(users.findById(10L)).thenReturn(Optional.of(u));
        when(sellers.findByUserId(10L)).thenReturn(Optional.empty());
        when(sellers.existsByStoreName("Ravi Store")).thenReturn(true);

        assertThrows(ApiException.class, () -> service.apply(10L, new UserDtos.SellerApply("Ravi Store", "desc")));
        verify(sellers, never()).save(any());
    }

    @Test
    void approvingSellerPromotesUserRoleAndSuspensionUpdatesStatus() {
        User u = new User();
        u.setId(10L);
        u.setRole(Role.CUSTOMER);
        SellerProfile sp = new SellerProfile();
        sp.setId(5L);
        sp.setUser(u);
        sp.setStoreName("Ravi Store");
        when(sellers.findById(5L)).thenReturn(Optional.of(sp));

        var approved = service.setSellerStatus(5L, SellerStatus.APPROVED);
        assertEquals(SellerStatus.APPROVED, approved.status());
        assertEquals(Role.SELLER, u.getRole());

        var suspended = service.setSellerStatus(5L, SellerStatus.SUSPENDED);
        assertEquals(SellerStatus.SUSPENDED, suspended.status());
    }
}
