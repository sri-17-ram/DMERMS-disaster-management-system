package com.dmerms.repository;

import com.dmerms.entity.Alert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {

    List<Alert> findAllByOrderBySentAtDesc();

    @Query("SELECT COUNT(a) FROM Alert a WHERE a.sentAt >= :startOfDay")
    long countAlertsSentToday(@Param("startOfDay") LocalDateTime startOfDay);

    /** Count alerts sent by a specific user in the last hour (rate limiting) */
    @Query("SELECT COUNT(a) FROM Alert a WHERE a.sentBy.id = :userId AND a.sentAt >= :since")
    long countByUserSince(@Param("userId") Long userId, @Param("since") LocalDateTime since);

}
