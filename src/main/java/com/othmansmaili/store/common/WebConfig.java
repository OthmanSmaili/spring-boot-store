package com.othmansmaili.store.common;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.config.annotation.PathMatchConfigurer;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;
import java.nio.file.Path;
import java.time.Duration;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Value("${store.uploads.dir}")
    private String uploadsDir;

    // API lives under /api so its paths never collide with the React app's client-side routes.
    @Override
    public void configurePathMatch(PathMatchConfigurer configurer) {
        configurer.addPathPrefix("/api", c -> c.isAnnotationPresent(RestController.class));
    }

    // Serve the built React app; unknown non-file paths (e.g. /products/3) fall back to index.html
    // so React Router can handle them. Unknown /api paths and missing assets still 404.
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Uploaded images. Filenames are random UUIDs that never change content, so they can be cached forever.
        // This more specific pattern wins over "/**", so a missing image is a 404 rather than index.html.
        // Demo product photos ship inside the jar (src/main/resources/demo-images) and are served from the same
        // URLs as uploads, so a fresh install shows them without copying files; uploaded files are checked first.
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(Path.of(uploadsDir).toAbsolutePath().toUri().toString(), "classpath:/demo-images/")
                .setCacheControl(CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable());

        registry.addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String path, Resource location) throws IOException {
                        var requested = location.createRelative(path);
                        if (requested.exists() && requested.isReadable()) {
                            return requested;
                        }
                        if (path.startsWith("api/") || path.contains(".")) {
                            return null;
                        }
                        var index = location.createRelative("index.html");
                        return index.exists() ? index : null;
                    }
                });
    }
}
