package com.example.order;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock
    private PaymentGateway gateway;

    @InjectMocks
    private OrderService service;

    @Test
    void successfulCheckoutReturnsPaidAndCorrectTotal() {
        when(gateway.charge("C-1", 60.0)).thenReturn(true);

        Order order = service.checkout("C-1", 2, 30);

        assertEquals("PAID", order.getStatus());
        assertEquals(60.0, order.getTotal(), 0.001);
        verify(gateway).charge("C-1", 60.0);
    }

    @Test
    void declinedPaymentReturnsFailed() {
        when(gateway.charge("C-1", 60.0)).thenReturn(false);

        Order order = service.checkout("C-1", 2, 30);

        assertEquals("FAILED", order.getStatus());
        verify(gateway).charge("C-1", 60.0);
    }

    @Test
    void missingCustomerIdIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> service.checkout(null, 1, 10));
        assertThrows(IllegalArgumentException.class, () -> service.checkout("  ", 1, 10));
        verifyNoInteractions(gateway);
    }

    @Test
    void zeroQuantityIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> service.checkout("C-1", 0, 10));
        verifyNoInteractions(gateway);
    }

    @Test
    void negativeQuantityIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> service.checkout("C-1", -1, 10));
        verifyNoInteractions(gateway);
    }

    @Test
    void zeroOrNegativeUnitPriceIsRejected() {
        assertThrows(IllegalArgumentException.class, () -> service.checkout("C-1", 1, 0));
        assertThrows(IllegalArgumentException.class, () -> service.checkout("C-1", 1, -5));
        verifyNoInteractions(gateway);
    }

    @Test
    void subtotalOfExactly100GetsNoDiscount() {
        when(gateway.charge(eq("C-1"), anyDouble())).thenReturn(true);

        Order order = service.checkout("C-1", 4, 25);

        assertEquals(100.0, order.getTotal(), 0.001);
        verify(gateway).charge("C-1", 100.0);
    }

    @Test
    void subtotalJustAbove100GetsTenPercentDiscount() {
        when(gateway.charge(eq("C-1"), anyDouble())).thenReturn(true);

        Order order = service.checkout("C-1", 1, 100.01);

        assertEquals(90.009, order.getTotal(), 0.001);
        verify(gateway).charge("C-1", order.getTotal());
    }
}
