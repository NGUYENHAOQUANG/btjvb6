package com.example.webdemo.config;

import com.example.webdemo.model.Category;
import com.example.webdemo.model.Role;
import com.example.webdemo.model.User;
import com.example.webdemo.repository.CategoryRepository;
import com.example.webdemo.repository.RoleRepository;
import com.example.webdemo.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Set;

@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner initData(CategoryRepository categoryRepository, 
                                     RoleRepository roleRepository,
                                     UserRepository userRepository,
                                     PasswordEncoder passwordEncoder) {
        return args -> {
            // Khởi tạo Category
            if (categoryRepository.count() == 0) {
                categoryRepository.saveAll(List.of(
                    new Category(0, "Laptop"),
                    new Category(0, "Smartphone"),
                    new Category(0, "Tablet"),
                    new Category(0, "Accessories")
                ));
            }

            // Khởi tạo Role
            if (roleRepository.count() == 0) {
                roleRepository.save(new Role("ROLE_ADMIN"));
                roleRepository.save(new Role("ROLE_USER"));
            }

            // Khởi tạo User mẫu
            if (userRepository.count() == 0) {
                Role adminRole = roleRepository.findByName("ROLE_ADMIN").orElse(null);
                Role userRole = roleRepository.findByName("ROLE_USER").orElse(null);

                User admin = new User();
                admin.setUsername("admin");
                admin.setPassword(passwordEncoder.encode("admin123"));
                admin.setRoles(Set.of(adminRole));

                User user = new User();
                user.setUsername("user");
                user.setPassword(passwordEncoder.encode("user123"));
                user.setRoles(Set.of(userRole));

                userRepository.saveAll(List.of(admin, user));
                System.out.println(">>> Sample Users (admin/user) created!");
            }
        };
    }
}
