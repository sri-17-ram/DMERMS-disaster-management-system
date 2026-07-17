package com.dmerms.util;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.ArrayList;

import static org.junit.jupiter.api.Assertions.*;

class JwtUtilTest {

    private JwtUtil jwtUtil;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil();
        // A 256-bit secret key base64 string or just a long string
        ReflectionTestUtils.setField(jwtUtil, "secretKey", "my_secret_key_that_must_be_at_least_32_bytes_long_for_hs256_algorithm");
    }

    @Test
    void testGenerateAndValidateToken() {
        UserDetails user = new User("testuser", "password", new ArrayList<>());
        String token = jwtUtil.generateToken(user);
        
        assertNotNull(token);
        assertEquals("testuser", jwtUtil.extractUsername(token));
        assertTrue(jwtUtil.isTokenValid(token, user));
    }

    @Test
    void testTokenValidationFailsForDifferentUser() {
        UserDetails user1 = new User("testuser1", "password", new ArrayList<>());
        UserDetails user2 = new User("testuser2", "password", new ArrayList<>());
        
        String token = jwtUtil.generateToken(user1);
        
        assertFalse(jwtUtil.isTokenValid(token, user2));
    }
}
