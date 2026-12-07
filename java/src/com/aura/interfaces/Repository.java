package com.aura.interfaces;

import java.util.List;
import java.util.Optional;

/**
 * Interface Generic Repository untuk operasi CRUD objek PBO.
 */
public interface Repository<T> {
    void simpan(T entitas);
    Optional<T> cariBerdasarkanId(int id);
    List<T> ambilSemua();
    boolean hapus(int id);
}
