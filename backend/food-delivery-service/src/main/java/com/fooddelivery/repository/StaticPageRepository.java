package com.fooddelivery.repository;

import com.fooddelivery.entity.StaticPage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StaticPageRepository extends JpaRepository<StaticPage, Long> {
    Optional<StaticPage> findBySlug(String slug);
    
    List<StaticPage> findByActiveTrueOrderByDisplayOrderAsc();
    
    List<StaticPage> findAllByOrderByDisplayOrderAsc();
    
    boolean existsBySlug(String slug);
    
    boolean existsBySlugAndIdNot(String slug, Long id);
}

