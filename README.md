# LRU Cache Visualiser (Java + Thymeleaf)

This repository now contains a minimal, dependency-free Java HTTP server that serves a static HTML/CSS UI and provides server-side LRU cache operations (no frontend JavaScript required).

Quick start (requires JDK 17+):

```powershell
mkdir out
javac -d out src/main/java/com/example/lrucache/*.java
java -cp out com.example.lrucache.Main
```

Open http://localhost:8080 in your browser.

Project structure:

- `src/main/java/com/example/lrucache` — Java sources (`LRUCache`, `Main`)
- `src/main/resources/static/styles.css` — Static CSS

