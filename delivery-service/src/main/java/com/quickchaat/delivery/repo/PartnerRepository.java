package com.quickchaat.delivery.repo;

import com.quickchaat.delivery.model.DeliveryPartner;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface PartnerRepository extends JpaRepository<DeliveryPartner, Long> {
    Optional<DeliveryPartner> findByUserId(Long userId);

    /** Online partners with no active delivery, excluding the one who just declined. */
    @Query("""
        select p from DeliveryPartner p where p.available = true
          and (:excluded is null or p.id <> :excluded)
          and not exists (select 1 from Delivery d where d.partnerId = p.id and d.status in
                                  (com.quickchaat.delivery.model.Delivery.Status.ASSIGNED, 
                                          com.quickchaat.delivery.model.Delivery.Status.ACCEPTED, 
                                          com.quickchaat.delivery.model.Delivery.Status.PICKED_UP
                                   )
                           )
        """)
    List<DeliveryPartner> findFree(Long excluded);
}
