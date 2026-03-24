package com.othmansmaili.store.common;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class HomeController {
    // Serve the React SPA for all client-side routes.
    // Regex [^\.]* matches paths without a file extension, so static assets
    // (/assets/main.js, /favicon.ico, etc.) are NOT intercepted.
    @GetMapping(value = {"/{path:[^\\.]*}", "/**/{path:[^\\.]*}"})
    public String spa() {
        return "forward:/index.html";
    }
}
