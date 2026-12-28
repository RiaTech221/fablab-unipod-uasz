package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.PaymentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Long> {
    Optional<PaymentTransaction> findByClientReference(String clientReference);
    Optional<PaymentTransaction> findByProviderSessionId(String providerSessionId);
}
