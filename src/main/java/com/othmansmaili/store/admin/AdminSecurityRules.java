package com.othmansmaili.store.admin;

import com.othmansmaili.store.common.SecurityRules;
import com.othmansmaili.store.users.Role;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AuthorizeHttpRequestsConfigurer;
import org.springframework.stereotype.Component;

@Component
public class AdminSecurityRules implements SecurityRules {
    @Override
    public void configure(AuthorizeHttpRequestsConfigurer<HttpSecurity>.AuthorizationManagerRequestMatcherRegistry registry) {
        // Protect admin API endpoints — React routes under /admin are served by the
        // SPA fallback and handled client-side, so only non-GET methods need ADMIN.
        registry
            .requestMatchers(HttpMethod.GET, "/admin/hello").hasRole(Role.ADMIN.name())
            .requestMatchers(HttpMethod.POST, "/admin/**").hasRole(Role.ADMIN.name())
            .requestMatchers(HttpMethod.PUT, "/admin/**").hasRole(Role.ADMIN.name())
            .requestMatchers(HttpMethod.PATCH, "/admin/**").hasRole(Role.ADMIN.name())
            .requestMatchers(HttpMethod.DELETE, "/admin/**").hasRole(Role.ADMIN.name());
    }
}
