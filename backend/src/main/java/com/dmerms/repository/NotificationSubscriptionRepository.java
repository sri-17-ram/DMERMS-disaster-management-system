package com.dmerms.repository;

import com.dmerms.entity.NotificationSubscription;
import com.dmerms.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationSubscriptionRepository extends JpaRepository<NotificationSubscription, Long> {
    Optional<NotificationSubscription> findBySubscriptionId(String subscriptionId);
    List<NotificationSubscription> findByUserId(Long userId);
    List<NotificationSubscription> findByRole(User.Role role);
    List<NotificationSubscription> findByDistrict(String district);
    void deleteBySubscriptionId(String subscriptionId);
}
