package com.aura.model;

/**
 * Abstract Class merepresentasikan pengguna sistem Aura Improvement.
 * Menerapkan konsep Abstraction dan Encapsulation (PBO).
 */
public abstract class User {
    private int id;
    private String nama;
    private String email;
    private String password;

    public User(int id, String nama, String email, String password) {
        this.id = id;
        this.nama = nama;
        this.email = email;
        this.password = password;
    }

    // Abstract methods wajib diimplementasikan oleh subclass (Mahasiswa & Admin)
    public abstract String getRole();
    public abstract void tampilkanInfo();

    // Getters dan Setters (Encapsulation)
    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getNama() {
        return nama;
    }

    public void setNama(String nama) {
        if (nama != null && !nama.trim().isEmpty()) {
            this.nama = nama.trim();
        }
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        if (email != null && email.contains("@")) {
            this.email = email.trim();
        }
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
