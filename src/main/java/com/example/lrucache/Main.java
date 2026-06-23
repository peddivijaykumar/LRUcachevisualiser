package com.example.lrucache;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.*;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;

public class Main {
    private static final LRUCache cache = new LRUCache(3);

    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);
        server.createContext("/", new RootHandler());
        server.createContext("/put", new PutHandler());
        server.createContext("/get", new GetHandler());
        server.createContext("/reset", new ResetHandler());
        server.createContext("/setCapacity", new SetCapacityHandler());
        server.createContext("/styles.css", new StaticCssHandler());
        server.setExecutor(null);
        System.out.println("Server running at http://localhost:8080/");
        server.start();
    }

    static class RootHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange ex) throws IOException {
            Map<String,Object> snap = cache.snapshot();
            String queried = null;
            String response = renderPage(snap, queried);
            sendHtml(ex, 200, response);
        }
    }

    static class PutHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange ex) throws IOException {
            if (!"POST".equalsIgnoreCase(ex.getRequestMethod())) { ex.sendResponseHeaders(405, -1); return; }
            String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            Map<String,String> form = parseForm(body);
            String key = form.get("key");
            String value = form.get("value");
            if (key != null && value != null) cache.put(key, value);
            redirect(ex, "/");
        }
    }

    static class GetHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange ex) throws IOException {
            if (!"GET".equalsIgnoreCase(ex.getRequestMethod())) { ex.sendResponseHeaders(405, -1); return; }
            String query = ex.getRequestURI().getQuery();
            Map<String,String> params = parseQuery(query);
            String key = params.get("key");
            String queriedValue = null;
            if (key != null) queriedValue = cache.get(key);
            String response = renderPage(cache.snapshot(), queriedValue);
            sendHtml(ex, 200, response);
        }
    }

    static class ResetHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange ex) throws IOException {
            if (!"POST".equalsIgnoreCase(ex.getRequestMethod())) { ex.sendResponseHeaders(405, -1); return; }
            cache.reset();
            redirect(ex, "/");
        }
    }

    static class SetCapacityHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange ex) throws IOException {
            if (!"POST".equalsIgnoreCase(ex.getRequestMethod())) { ex.sendResponseHeaders(405, -1); return; }
            String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            Map<String,String> form = parseForm(body);
            String capStr = form.get("capacity");
            try {
                if (capStr != null) cache.setCapacity(Integer.parseInt(capStr));
            } catch (NumberFormatException ignored) {}
            redirect(ex, "/");
        }
    }

    static class StaticCssHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange ex) throws IOException {
            Path p = Path.of("src/main/resources/static/styles.css");
            if (!Files.exists(p)) { ex.sendResponseHeaders(404, -1); return; }
            byte[] bytes = Files.readAllBytes(p);
            ex.getResponseHeaders().set("Content-Type", "text/css; charset=utf-8");
            ex.sendResponseHeaders(200, bytes.length);
            try (OutputStream os = ex.getResponseBody()) { os.write(bytes); }
        }
    }

    // Utilities
    private static void sendHtml(HttpExchange ex, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "text/html; charset=utf-8");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) { os.write(bytes); }
    }

    private static void redirect(HttpExchange ex, String location) throws IOException {
        ex.getResponseHeaders().set("Location", location);
        ex.sendResponseHeaders(303, -1);
    }

    private static Map<String,String> parseForm(String body) throws UnsupportedEncodingException {
        Map<String,String> map = new HashMap<>();
        if (body == null || body.isEmpty()) return map;
        String[] pairs = body.split("&");
        for (String p : pairs) {
            int idx = p.indexOf('=');
            if (idx > 0) {
                String k = URLDecoder.decode(p.substring(0, idx), StandardCharsets.UTF_8);
                String v = URLDecoder.decode(p.substring(idx+1), StandardCharsets.UTF_8);
                map.put(k, v);
            }
        }
        return map;
    }

    private static Map<String,String> parseQuery(String q) throws UnsupportedEncodingException {
        return parseForm(q == null ? "" : q);
    }

    private static String renderPage(Map<String,Object> snap, String queriedValue) {
        StringBuilder sb = new StringBuilder();
        sb.append("<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\">"
                +"<meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
                +"<title>LRU Cache Visualiser</title><link rel=\"stylesheet\" href=\"/styles.css\"></head><body><main>");
        sb.append("<h1>LRU Cache Visualiser (Server-side)</h1>");

        sb.append("<section><h2>Operations</h2>");
        sb.append("<form method=\"post\" action=\"/put\">Key: <input name=\"key\" required> Value: <input name=\"value\" required> <button type=\"submit\">Put</button></form>");
        sb.append("<form method=\"get\" action=\"/get\">Get Key: <input name=\"key\" required> <button type=\"submit\">Get</button></form>");
        sb.append("<form method=\"post\" action=\"/setCapacity\">Capacity: <input type=\"number\" name=\"capacity\" min=\"1\" value=\""+snap.get("capacity")+"\"> <button type=\"submit\">Set Capacity</button></form>");
        sb.append("<form method=\"post\" action=\"/reset\"><button type=\"submit\">Reset</button></form>");
        sb.append("</section>");

        sb.append("<section><h2>Snapshot</h2>");
        sb.append("<div><p>Size: "+snap.get("size")+"</p><p>Capacity: "+snap.get("capacity")+"</p>");
        sb.append("<p>Head: "+snap.get("head")+"</p><p>Tail: "+snap.get("tail")+"</p></div>");

        sb.append("<table><thead><tr><th>Key</th><th>Value</th></tr></thead><tbody>");
        List<Map<String,String>> nodes = (List<Map<String,String>>) snap.get("nodes");
        for (Map<String,String> n : nodes) {
            sb.append("<tr><td>").append(escapeHtml(n.get("key"))).append("</td><td>").append(escapeHtml(n.get("value"))).append("</td></tr>");
        }
        sb.append("</tbody></table>");

        Map<String,Integer> stats = (Map<String,Integer>) snap.get("stats");
        sb.append("<div><h3>Stats</h3><p>Ops: "+stats.get("ops")+"</p><p>Hits: "+stats.get("hits")+"</p><p>Misses: "+stats.get("misses")+"</p></div>");

        if (queriedValue != null) {
            sb.append("<div><h3>Queried Value</h3><p>").append(escapeHtml(queriedValue)).append("</p></div>");
        }

        sb.append("</section></main></body></html>");
        return sb.toString();
    }

    private static String escapeHtml(String s) {
        if (s == null) return "";
        return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\"", "&quot;").replace("'","&#x27;");
    }
}
