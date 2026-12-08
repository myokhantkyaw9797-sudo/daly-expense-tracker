package com.jdc.expensetracker.security.user.repository;

import com.jdc.expensetracker.security.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    @Query("""
            Select u from User u where u.username=:usernameOrEmail OR
            u.email=:usernameOrEmail
""")
    Optional<User> findByUsernameOrEmail(String usernameOrEmail);
    Optional<User> findByEmailIgnoreCase(String email);
}
