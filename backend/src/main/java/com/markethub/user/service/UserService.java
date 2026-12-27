package com.markethub.user.service;

import com.markethub.common.exception.ApiException;
import com.markethub.user.dto.UserDtos.SellerApply;
import com.markethub.user.dto.UserDtos.SellerView;
import com.markethub.user.dto.UserDtos.UserView;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.markethub.user.entity.SellerProfile;
import com.markethub.user.entity.User;
import com.markethub.user.enums.Role;
import com.markethub.user.enums.SellerStatus;
import com.markethub.user.repository.SellerProfileRepository;
import com.markethub.user.repository.UserRepository;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {
    private final UserRepository users;
    private final SellerProfileRepository sellers;

    @Transactional(readOnly = true)
    public UserView get(Long id) {
        return UserView.of(user(id));
    }

    public UserView rename(Long id, String name) {
        User u = user(id);
        u.setName(name.trim());
        return UserView.of(u);
    }

    @Transactional(readOnly = true)
    public List<UserView> all() {
        return users.findAll().stream().map(UserView::of).toList();
    }

    public UserView setEnabled(Long adminId, Long id, boolean enabled) {
        if (adminId.equals(id)) {
            throw ApiException.bad("You cannot change your own account status");
        }
        User u = user(id);
        u.setEnabled(enabled);
        return UserView.of(u);
    }

    public SellerView apply(Long userId, SellerApply r) {
        User u = user(userId);
        if (u.getRole() != Role.CUSTOMER) {
            throw ApiException.conflict("Only customers can apply");
        }
        if (sellers.findByUserId(userId).isPresent()) {
            throw ApiException.conflict("Application already exists");
        }
        if (sellers.existsByStoreName(r.storeName().trim())) {
            throw ApiException.conflict("Store name taken");
        }
        SellerProfile s = new SellerProfile();
        s.setUser(u);
        s.setStoreName(r.storeName().trim());
        s.setDescription(r.description());
        return SellerView.of(sellers.save(s));
    }

    @Transactional(readOnly = true)
    public SellerView mySeller(Long userId) {
        return SellerView.of(sellers.findByUserId(userId)
                .orElseThrow(() -> ApiException.notFound("Seller profile")));
    }

    @Transactional(readOnly = true)
    public List<SellerView> allSellers() {
        return sellers.findAllWithUser().stream().map(SellerView::of).toList();
    }

    public SellerView setSellerStatus(Long sellerId, SellerStatus status) {
        SellerProfile s = sellers.findById(sellerId)
                .orElseThrow(() -> ApiException.notFound("Seller"));
        s.setStatus(status);
        if (status == SellerStatus.APPROVED) {
            s.getUser().setRole(Role.SELLER);
        }
        return SellerView.of(s);
    }

    private User user(Long id) {
        return users.findById(id).orElseThrow(() -> ApiException.notFound("User"));
    }
}
