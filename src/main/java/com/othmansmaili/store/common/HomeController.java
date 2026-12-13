package com.othmansmaili.store.common;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.boot.web.servlet.error.ErrorController;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

// Unmatched browser navigations (e.g. /products/3, /admin/settings) 404 here and get the
// React index.html so client-side routing can take over; static assets and APIs are untouched.
@RestController
public class HomeController implements ErrorController {
    private final ClassPathResource indexHtml = new ClassPathResource("static/index.html");

    @RequestMapping("/error")
    public ResponseEntity<byte[]> error(HttpServletRequest request) throws IOException {
        Object status = request.getAttribute(RequestDispatcher.ERROR_STATUS_CODE);
        int code = status instanceof Integer i ? i : 500;
        String accept = request.getHeader("Accept");
        boolean wantsHtml = accept != null && accept.contains(MediaType.TEXT_HTML_VALUE);

        if (code == HttpStatus.NOT_FOUND.value() && wantsHtml && indexHtml.exists()) {
            return ResponseEntity.ok()
                    .contentType(MediaType.TEXT_HTML)
                    .cacheControl(CacheControl.noCache())
                    .body(indexHtml.getContentAsByteArray());
        }
        return ResponseEntity.status(code).build();
    }
}
