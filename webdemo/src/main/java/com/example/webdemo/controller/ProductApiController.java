package com.example.webdemo.controller;

import com.example.webdemo.model.Category;
import com.example.webdemo.model.Product;
import com.example.webdemo.service.CategoryService;
import com.example.webdemo.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "*") // Cho phép gọi từ React
public class ProductApiController {

    private final ProductService productService;
    private final CategoryService categoryService;

    public ProductApiController(ProductService productService, CategoryService categoryService) {
        this.productService = productService;
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable int id) {
        Product product = productService.findById(id);
        if (product == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(product);
    }

    @PostMapping
    public ResponseEntity<Product> createProduct(@RequestParam("name") String name,
                                @RequestParam("price") Double price,
                                @RequestParam("categoryId") int categoryId,
                                @RequestParam(value = "imageFile", required = false) MultipartFile imageFile) throws IOException {
        Product product = new Product();
        product.setName(name);
        product.setPrice(price);
        Category category = categoryService.findById(categoryId);
        product.setCategory(category);
        productService.addProduct(product, imageFile);
        return ResponseEntity.ok(product);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable int id,
                                @RequestParam("name") String name,
                                @RequestParam("price") Double price,
                                @RequestParam("categoryId") int categoryId,
                                @RequestParam(value = "imageFile", required = false) MultipartFile imageFile) throws IOException {
        Product product = productService.findById(id);
        if (product == null) return ResponseEntity.notFound().build();
        
        product.setName(name);
        product.setPrice(price);
        Category category = categoryService.findById(categoryId);
        product.setCategory(category);
        
        productService.updateProduct(product, imageFile);
        return ResponseEntity.ok(product);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable int id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/categories")
    public List<Category> getAllCategories() {
        return categoryService.getAllCategories();
    }
}
