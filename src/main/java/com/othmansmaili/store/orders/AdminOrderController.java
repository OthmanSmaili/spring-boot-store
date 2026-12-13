package com.othmansmaili.store.orders;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@AllArgsConstructor
@RestController
@RequestMapping("/admin/orders")
@Tag(name = "Admin")
public class AdminOrderController {
    private final OrderService orderService;

    @GetMapping
    @Operation(summary = "Get all orders from all customers")
    public List<OrderDto> getAllOrders() {
        return orderService.getAllOrdersForAdmin();
    }
}
