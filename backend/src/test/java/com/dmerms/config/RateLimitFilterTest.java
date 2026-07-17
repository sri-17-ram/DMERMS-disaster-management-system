package com.dmerms.config;

import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

class RateLimitFilterTest {

    @Test
    void testGlobalRateLimiting() throws Exception {
        RateLimitFilter filter = new RateLimitFilter();
        FilterChain filterChain = mock(FilterChain.class);

        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr("192.168.1.1");
        request.setRequestURI("/api/v1/some-endpoint");

        // global bucket is 100 requests per minute
        for (int i = 0; i < 100; i++) {
            MockHttpServletResponse response = new MockHttpServletResponse();
            filter.doFilterInternal(request, response, filterChain);
            assertEquals(200, response.getStatus()); // default mock response status
        }

        // 101st request should be rate limited
        MockHttpServletResponse rateLimitedResponse = new MockHttpServletResponse();
        filter.doFilterInternal(request, rateLimitedResponse, filterChain);
        assertEquals(429, rateLimitedResponse.getStatus());
        
        verify(filterChain, times(100)).doFilter(any(), any());
    }
}
