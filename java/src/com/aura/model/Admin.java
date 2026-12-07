package com.aura.model;

/**
 * Subclass Admin yang mewarisi (Inheritance) kelas User.
 */
public class Admin extends User {
    private String levelAkses;

    public Admin(int id, String nama, String email, String password, String levelAkses) {
        super(id, nama, email, password);
        this.levelAkses = levelAkses;
    }

    @Override
    public String getRole() {
        return "admin";
    }

    @Override
    public void tampilkanInfo() {
        System.out.println("=== PROFIL ADMIN ===");
        System.out.println("ID         : " + getId());
        System.out.println("Nama       : " + getNama());
        System.out.println("Email      : " + getEmail());
        System.out.println("Role       : " + getRole());
        System.out.println("Akses      : " + levelAkses);
    }

    public String getLevelAkses() {
        return levelAkses;
    }

    public void setLevelAkses(String levelAkses) {
        this.levelAkses = levelAkses;
    }
}
