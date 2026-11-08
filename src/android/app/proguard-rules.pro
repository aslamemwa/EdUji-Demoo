# R8 / ProGuard rules for EdUji CBT Client

# Keep Room SQLite schemas and entities
-keep class * extends androidx.room.RoomDatabase
-keep @androidx.room.Entity class *
-dontwarn androidx.room.paging.**

# Keep Kotlinx Serialization models
-keepattributes *Annotation*,InnerClasses
-dontnote kotlinx.serialization.SerializationKt
-keepclassmembers class * {
    *** Companion;
}
-keepclasseswithmembers class * {
    kotlinx.serialization.KSerializer serializer();
}

# Keep Retrofit interface methods
-dontwarn retrofit2.**
-keep class retrofit2.** { *; }
-keepattributes Signature
-keepattributes Exceptions

# Keep DTO data classes
-keep class com.eduji.cbt.data.remote.dto.** { *; }
-keep class com.eduji.cbt.data.local.entity.** { *; }
