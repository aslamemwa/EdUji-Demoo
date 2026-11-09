plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.serialization)
    alias(libs.plugins.ksp)
}

val localBuildDir = System.getenv("LOCALAPPDATA")?.replace('\\', '/') ?: "C:/tmp"
layout.buildDirectory.set(file("$localBuildDir/eduji_android_build/app"))

android {
    namespace = "com.eduji.cbt"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.eduji.cbt"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
    }

    signingConfigs {
        create("release") {
            storeFile = file("eduji-release-key.jks")
            storePassword = System.getenv("EDUJI_KEYSTORE_PASSWORD") ?: "eduji_sdit_alfarih_keystore_2026"
            keyAlias = System.getenv("EDUJI_KEY_ALIAS") ?: "eduji-release"
            keyPassword = System.getenv("EDUJI_KEY_PASSWORD") ?: "eduji_sdit_alfarih_keystore_2026"
            enableV1Signing = true
            enableV2Signing = true
            enableV3Signing = true
            enableV4Signing = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            isShrinkResources = false
            signingConfig = signingConfigs.getByName("release")
        }
        debug {
            isMinifyEnabled = false
            applicationIdSuffix = ".debug"
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
        freeCompilerArgs += listOf(
            "-opt-in=androidx.compose.material3.ExperimentalMaterial3Api",
            "-opt-in=kotlinx.coroutines.ExperimentalCoroutinesApi"
        )
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    composeOptions {
        kotlinCompilerExtensionVersion = "1.5.14"
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    // AndroidX Core & Lifecycle
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)

    // Jetpack Compose (Material 3 BOM)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons.extended)
    implementation(libs.androidx.navigation.compose)

    // Room SQLite (Offline-First Storage Engine)
    implementation(libs.androidx.room.runtime)
    implementation(libs.androidx.room.ktx)
    ksp(libs.androidx.room.compiler)

    // WorkManager (Background Batch Sync Engine)
    implementation(libs.androidx.work.runtime.ktx)

    // Networking (Retrofit, OkHttp, Kotlinx Serialization)
    implementation(libs.retrofit)
    implementation(libs.retrofit.converter.kotlinx)
    implementation(libs.okhttp)
    implementation(libs.okhttp.logging)
    implementation(libs.kotlinx.serialization.json)
    implementation(libs.kotlinx.coroutines.android)

    // Testing
    testImplementation(libs.junit)
    testImplementation(libs.androidx.room.testing)
    androidTestImplementation(libs.androidx.junit)
    androidTestImplementation(libs.androidx.espresso.core)
    androidTestImplementation(platform(libs.androidx.compose.bom))
    androidTestImplementation(libs.androidx.ui.test.junit4)
    debugImplementation(libs.androidx.ui.tooling)
    debugImplementation(libs.androidx.ui.test.manifest)
}

// Automatically create EdUji-Siswa-v1.0.apk per Dokumen 08 §2
tasks.register("copyReleaseApk") {
    description = "Copies app-release.apk to EdUji-Siswa-v1.0.apk per project spec"
    doLast {
        val releaseDir = layout.buildDirectory.dir("outputs/apk/release").get().asFile
        val sourceApk = File(releaseDir, "app-release.apk")
        if (sourceApk.exists()) {
            sourceApk.copyTo(File(releaseDir, "EdUji-Siswa-v1.0.apk"), overwrite = true)
            val projectTargetDir = project.file("build/outputs/apk/release")
            projectTargetDir.mkdirs()
            sourceApk.copyTo(File(projectTargetDir, "EdUji-Siswa-v1.0.apk"), overwrite = true)
        }
    }
}

tasks.matching { it.name == "assembleRelease" }.configureEach {
    finalizedBy("copyReleaseApk")
}
