package com.voclang.data.local

import android.content.Context
import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.Room
import androidx.room.RoomDatabase

@Entity(tableName = "cached_lists")
data class CachedListEntity(
    @PrimaryKey val compositeKey: String, // "builtin:1" or "custom:5" or "local:170000"
    val remoteId: Int,
    val testType: String, // "builtin" | "custom"
    val listName: String,
    val langFrom: String,
    val langTo: String,
    val level: String,
    val wordType: String,
    val status: String,
    val isLocalOnly: Boolean = false,
)

@Entity(tableName = "cached_words")
data class CachedWordEntity(
    @PrimaryKey(autoGenerate = true) val localId: Int = 0,
    val listKey: String,
    val remoteId: Int,
    val word1: String,
    val word2: String,
)

@Entity(tableName = "cached_word_mastery")
data class CachedWordMasteryEntity(
    @PrimaryKey val wordString: String,
    val streak: Int,
)

@Entity(tableName = "cached_test_mastery")
data class CachedTestMasteryEntity(
    @PrimaryKey val testKey: String, // "builtin:1" or "custom:5"
    val streak: Int,
)

@Dao
interface VoclangDao {
    @Query("SELECT * FROM cached_lists WHERE testType = :type ORDER BY remoteId DESC")
    suspend fun getListsByType(type: String): List<CachedListEntity>

    @Query("SELECT * FROM cached_lists WHERE compositeKey = :key LIMIT 1")
    suspend fun getList(key: String): CachedListEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertLists(lists: List<CachedListEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertList(list: CachedListEntity)

    @Query("SELECT MIN(remoteId) FROM cached_lists WHERE remoteId < 0")
    suspend fun getMinLocalListId(): Int?

    @Query("UPDATE cached_lists SET listName = COALESCE(:name, listName), status = COALESCE(:status, status) WHERE compositeKey = :key")
    suspend fun updateListFields(key: String, name: String?, status: String?)

    @Query("DELETE FROM cached_lists WHERE compositeKey = :key")
    suspend fun deleteList(key: String)

    @Query("DELETE FROM cached_lists WHERE testType = 'custom' AND isLocalOnly = 0")
    suspend fun clearSyncedCustomLists()

    @Query("DELETE FROM cached_lists WHERE testType = 'custom'")
    suspend fun clearAllCustomLists()

    @Query("DELETE FROM cached_words WHERE listKey NOT IN (SELECT compositeKey FROM cached_lists)")
    suspend fun pruneOrphanWords()

    @Query("SELECT * FROM cached_words WHERE listKey = :listKey ORDER BY localId ASC")
    suspend fun getWords(listKey: String): List<CachedWordEntity>

    @Query("DELETE FROM cached_words WHERE listKey = :listKey")
    suspend fun clearWordsForList(listKey: String)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertWords(words: List<CachedWordEntity>)

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertWord(word: CachedWordEntity)

    @Query("DELETE FROM cached_words WHERE localId = :localId")
    suspend fun deleteLocalWord(localId: Int)

    @Query("DELETE FROM cached_words WHERE remoteId = :remoteId")
    suspend fun deleteByRemoteId(remoteId: Int)

    @Query("SELECT * FROM cached_word_mastery")
    suspend fun getAllWordMastery(): List<CachedWordMasteryEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertWordMastery(items: List<CachedWordMasteryEntity>)

    @Query("DELETE FROM cached_word_mastery")
    suspend fun clearWordMastery()

    @Query("SELECT * FROM cached_test_mastery")
    suspend fun getAllTestMastery(): List<CachedTestMasteryEntity>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsertTestMastery(items: List<CachedTestMasteryEntity>)

    @Query("DELETE FROM cached_test_mastery")
    suspend fun clearTestMastery()
}

@Database(
    entities = [
        CachedListEntity::class,
        CachedWordEntity::class,
        CachedWordMasteryEntity::class,
        CachedTestMasteryEntity::class,
    ],
    version = 1,
    exportSchema = false,
)
abstract class VoclangDatabase : RoomDatabase() {
    abstract fun dao(): VoclangDao

    companion object {
        fun build(context: Context): VoclangDatabase =
            Room.databaseBuilder(context, VoclangDatabase::class.java, "voclang_offline.db")
                .fallbackToDestructiveMigration()
                .build()
    }
}
