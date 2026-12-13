package com.othmansmaili.store.common;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@Controller
public class HomeController {
    // {*path} captures everything (including slashes) and has lowest priority in
    // PathPatternParser, so all @RestController endpoints still take precedence.
    @GetMapping("/{*path}")
    public String spa(@PathVariable String path) {
        // Let Spring's default handler serve actual static files (assets/*.js, *.css, etc.)
        if (path.contains(".")) {
            return null;
        }
        return "forward:/index.html";
    }
}
