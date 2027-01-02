package com.hospital.config;

import com.hospital.entity.Permission;
import com.hospital.entity.Role;
import com.hospital.entity.User;
import com.hospital.repository.UserRepository;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.HashSet;
import java.util.Set;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository) {

        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        final String authorizationHeader =
                request.getHeader("Authorization");

        if (authorizationHeader == null ||
                !authorizationHeader.startsWith("Bearer ")) {

            filterChain.doFilter(request, response);
            return;
        }

        String token = authorizationHeader.substring(7);

        try {
            String email = jwtService.extractUsername(token);

            if (email != null &&
                    SecurityContextHolder.getContext()
                            .getAuthentication() == null &&
                    jwtService.isTokenValid(token, email)) {

                User user = userRepository.findByEmail(email)
                        .orElse(null);

                if (user != null &&
                        Boolean.TRUE.equals(user.getEnabled())) {

                    Set<SimpleGrantedAuthority> authorities =
                            new HashSet<>();

                    if ("ADMIN".equalsIgnoreCase(user.getRole())) {

                        authorities.add(
                                new SimpleGrantedAuthority("ROLE_ADMIN"));

                    } else if ("EMPLOYEE".equalsIgnoreCase(user.getRole())) {

                        authorities.add(
                                new SimpleGrantedAuthority("ROLE_EMPLOYEE"));

                        if (user.getAssignedRoles() != null) {

                            for (Role role : user.getAssignedRoles()) {

                                if (!Boolean.TRUE.equals(role.getEnabled()) ||
                                        role.getPermissions() == null) {
                                    continue;
                                }

                                for (Permission permission :
                                        role.getPermissions()) {

                                    String authority =
                                            permission.getModuleCode()
                                                    + "_"
                                                    + permission.getActionCode();

                                    authorities.add(
                                            new SimpleGrantedAuthority(authority));
                                }
                            }
                        }
                    }

                    if (!authorities.isEmpty()) {

                        UsernamePasswordAuthenticationToken authentication =
                                new UsernamePasswordAuthenticationToken(
                                        email,
                                        null,
                                        authorities);

                        authentication.setDetails(
                                new WebAuthenticationDetailsSource()
                                        .buildDetails(request));

                        SecurityContextHolder.getContext()
                                .setAuthentication(authentication);
                    }
                }
            }

        } catch (JwtException | IllegalArgumentException exception) {

            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }
}