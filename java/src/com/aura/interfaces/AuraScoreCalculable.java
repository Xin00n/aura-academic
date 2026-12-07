package com.aura.interfaces;

/**
 * Interface untuk objek yang dapat dihitung skor kedisiplinan dan capaian Aura-nya.
 * Menerapkan prinsip Polymorphism dan Abstraction dalam PBO.
 */
public interface AuraScoreCalculable {
    double hitungAuraScore();
    String getKategoriAura();
}
