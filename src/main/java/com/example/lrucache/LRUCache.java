package com.example.lrucache;

import java.util.*;

public class LRUCache {
    private static class Node {
        String key;
        String value;
        Node prev;
        Node next;

        Node(String k, String v) { key = k; value = v; }
    }

    private int capacity;
    private final Map<String, Node> map = new HashMap<>();
    private Node head; // MRU
    private Node tail; // LRU
    private int size = 0;
    private int hits = 0, misses = 0, ops = 0;

    public LRUCache() { this(3); }

    public LRUCache(int capacity) {
        if (capacity < 1) throw new IllegalArgumentException("Capacity must be >= 1");
        this.capacity = capacity;
    }

    public synchronized int getSize() { return size; }

    public synchronized int getCapacity() { return capacity; }

    public synchronized void setCapacity(int cap) {
        if (cap < 1) throw new IllegalArgumentException("Capacity must be >= 1");
        this.capacity = cap;
        while (size > capacity) evict();
    }

    private void attachToHead(Node node) {
        node.next = head;
        node.prev = null;
        if (head != null) head.prev = node;
        head = node;
        if (tail == null) tail = node;
    }

    private void detach(Node node) {
        if (node.prev != null) node.prev.next = node.next;
        if (node.next != null) node.next.prev = node.prev;
        if (node == head) head = node.next;
        if (node == tail) tail = node.prev;
        node.next = null;
        node.prev = null;
    }

    private String evict() {
        if (tail == null) return null;
        String key = tail.key;
        map.remove(key);
        Node oldTail = tail;
        if (oldTail.prev != null) {
            tail = oldTail.prev;
            tail.next = null;
        } else {
            head = tail = null;
        }
        size--;
        return key;
    }

    public synchronized String get(String key) {
        ops++;
        Node node = map.get(key);
        if (node == null) {
            misses++;
            return null;
        }
        detach(node);
        attachToHead(node);
        hits++;
        return node.value;
    }

    public synchronized void put(String key, String value) {
        ops++;
        Node existing = map.get(key);
        if (existing != null) {
            existing.value = value;
            detach(existing);
            attachToHead(existing);
            return;
        }
        Node node = new Node(key, value);
        map.put(key, node);
        attachToHead(node);
        size++;
        if (size > capacity) {
            evict();
        }
    }

    public synchronized void reset() {
        map.clear();
        head = tail = null;
        size = 0;
        hits = misses = ops = 0;
    }

    public synchronized Map<String, Object> snapshot() {
        List<Map<String, String>> nodes = new ArrayList<>();
        Node cur = head;
        while (cur != null) {
            Map<String, String> m = new HashMap<>();
            m.put("key", cur.key);
            m.put("value", cur.value);
            nodes.add(m);
            cur = cur.next;
        }
        Map<String, Object> snap = new HashMap<>();
        snap.put("nodes", nodes);
        snap.put("head", head != null ? head.key : null);
        snap.put("tail", tail != null ? tail.key : null);
        snap.put("size", size);
        snap.put("capacity", capacity);
        Map<String, Integer> stats = new HashMap<>();
        stats.put("hits", hits);
        stats.put("misses", misses);
        stats.put("ops", ops);
        snap.put("stats", stats);
        return snap;
    }
}
