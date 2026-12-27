package com.markethub.catalog.service;

import com.markethub.common.exception.ApiException;
import com.markethub.user.entity.SellerProfile;
import com.markethub.user.repository.SellerProfileRepository;
import com.markethub.user.enums.SellerStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.markethub.catalog.entity.Inventory;
import com.markethub.catalog.entity.Product;
import com.markethub.catalog.repository.CategoryRepository;
import com.markethub.catalog.repository.InventoryRepository;
import com.markethub.catalog.repository.ProductRepository;

@Service
@RequiredArgsConstructor
@Transactional
public class CatalogService {
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("id", "name", "price", "createdAt");

    private final ProductRepository products;
    private final InventoryRepository inventory;
    private final CategoryRepository categories;
    private final SellerProfileRepository sellers;

    public record ProductRequest(
            @NotNull Long categoryId,
            @NotBlank @Size(max = 60) String sku,
            @NotBlank @Size(max = 150) String name,
            @Size(max = 2000) String description,
            @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal price,
            @Min(0) int initialStock) { }

    public record ProductUpdateRequest(
            @NotNull Long categoryId,
            @NotBlank @Size(max = 150) String name,
            @Size(max = 2000) String description,
            @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal price,
            Boolean active) { }

    public record ProductView(
            Long id,
            Long sellerId,
            String storeName,
            Long categoryId,
            String sku,
            String name,
            String description,
            BigDecimal price,
            boolean active) {
        static ProductView of(Product p) {
            return new ProductView(
                    p.getId(),
                    p.getSeller().getId(),
                    p.getSeller().getStoreName(),
                    p.getCategory().getId(),
                    p.getSku(),
                    p.getName(),
                    p.getDescription(),
                    p.getPrice(),
                    p.isActive());
        }
    }

    public record PageView<T>(List<T> items, int page, int size, long total) { }

    public record StockView(Long productId, int quantity) { }

    @Transactional(readOnly = true)
    public PageView<ProductView> search(
            String q,
            Long categoryId,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            int page,
            int size,
            String sortBy,
            String direction) {
        if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0) {
            throw ApiException.bad("minPrice must not exceed maxPrice");
        }
        String sortField = sortBy != null && ALLOWED_SORT_FIELDS.contains(sortBy) ? sortBy : "id";
        Sort.Direction dir = "desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC;
        Page<Product> result = products.search(
                q == null ? "" : q.trim(),
                categoryId,
                minPrice,
                maxPrice,
                PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(dir, sortField)));
        return new PageView<>(result.map(ProductView::of).getContent(), result.getNumber(), result.getSize(), result.getTotalElements());
    }

    @Transactional(readOnly = true)
    public PageView<ProductView> myProducts(Long userId, int page, int size) {
        SellerProfile seller = approvedSeller(userId);
        Page<Product> result = products.findBySellerId(
                seller.getId(),
                PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(Sort.Direction.DESC, "id")));
        return new PageView<>(result.map(ProductView::of).getContent(), result.getNumber(), result.getSize(), result.getTotalElements());
    }

    @Transactional(readOnly = true)
    public ProductView get(Long id) {
        return ProductView.of(products.findWithDetailsById(id)
                .filter(Product::isSellable)
                .orElseThrow(() -> ApiException.notFound("Product")));
    }

    public ProductView create(Long userId, ProductRequest r) {
        SellerProfile seller = approvedSeller(userId);
        if (products.existsBySku(r.sku().trim())) {
            throw ApiException.conflict("SKU already exists");
        }
        Product p = new Product();
        p.setSeller(seller);
        p.setSku(r.sku().trim());
        p.setCategory(categories.findById(r.categoryId()).orElseThrow(() -> ApiException.notFound("Category")));
        p.setName(r.name().trim());
        p.setDescription(r.description());
        p.setPrice(r.price());
        products.save(p);
        Inventory i = new Inventory();
        i.setProduct(p);
        i.setQuantity(r.initialStock());
        inventory.save(i);
        return ProductView.of(p);
    }

    /** SKU and stock are not changed here; stock goes through the inventory API. */
    public ProductView update(Long userId, Long id, ProductUpdateRequest r) {
        Product p = owned(userId, id);
        p.setCategory(categories.findById(r.categoryId()).orElseThrow(() -> ApiException.notFound("Category")));
        p.setName(r.name().trim());
        p.setDescription(r.description());
        p.setPrice(r.price());
        if (r.active() != null) {
            p.setActive(r.active());
        }
        return ProductView.of(p);
    }

    public void deactivate(Long userId, Long id) {
        owned(userId, id).setActive(false);
    }

    @Transactional(readOnly = true)
    public StockView stock(Long userId, Long productId) {
        owned(userId, productId);
        return new StockView(productId, inventory.findByProductId(productId)
                .orElseThrow(() -> ApiException.notFound("Inventory"))
                .getQuantity());
    }

    public StockView setStock(Long userId, Long productId, int quantity) {
        owned(userId, productId);
        Inventory i = inventory.lockByProductId(productId)
                .orElseThrow(() -> ApiException.notFound("Inventory"));
        i.setQuantity(quantity);
        return new StockView(productId, quantity);
    }

    private SellerProfile approvedSeller(Long userId) {
        return sellers.findByUserId(userId)
                .filter(s -> s.getStatus() == SellerStatus.APPROVED)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "Approved seller account required"));
    }

    /** Another seller's product is reported as missing so its existence is not leaked. */
    private Product owned(Long userId, Long productId) {
        SellerProfile s = approvedSeller(userId);
        return products.findById(productId)
                .filter(p -> p.getSeller().getId().equals(s.getId()))
                .orElseThrow(() -> ApiException.notFound("Product"));
    }
}
