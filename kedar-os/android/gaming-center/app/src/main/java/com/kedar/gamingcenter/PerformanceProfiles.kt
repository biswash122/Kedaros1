package com.kedar.gamingcenter

import android.content.Context
import android.provider.Settings

/**
 * Safe, reversible performance profiles for Acer Aspire R3-131T (2 GB RAM, N3050).
 * Never disables thermal protection, SELinux, or essential Android services.
 */
enum class KedarProfile(
    val title: String,
    val description: String,
    val animationScale: Float
) {
    BALANCED(
        title = "Balanced",
        description = "Standard 1.0x animations and normal desktop responsiveness.",
        animationScale = 1.0f
    ),
    GAMING(
        title = "Gaming",
        description = "Disables window/transition animations (0.0x) to reduce compositor overhead during play.",
        animationScale = 0.0f
    ),
    BATTERY_SAVER(
        title = "Battery Saver",
        description = "Uses 0.5x lightweight transitions and guides users to Android battery saver settings.",
        animationScale = 0.5f
    ),
    LOW_MEMORY(
        title = "Low Memory",
        description = "Sets 0.0x animations and recommends keeping only one active app open on 2 GB RAM.",
        animationScale = 0.0f
    );
}

object PerformanceProfiles {
    private const val PREFS_NAME = "kedar_gc_profiles"
    private const val KEY_PROFILE = "active_profile"

    fun getActive(context: Context): KedarProfile {
        val raw = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KEY_PROFILE, KedarProfile.BALANCED.name)
        return KedarProfile.values().firstOrNull { it.name == raw } ?: KedarProfile.BALANCED
    }

    fun apply(context: Context, profile: KedarProfile): String {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_PROFILE, profile.name)
            .apply()

        return try {
            val cr = context.contentResolver
            Settings.Global.putFloat(cr, Settings.Global.WINDOW_ANIMATION_SCALE, profile.animationScale)
            Settings.Global.putFloat(cr, Settings.Global.TRANSITION_ANIMATION_SCALE, profile.animationScale)
            Settings.Global.putFloat(cr, Settings.Global.ANIMATOR_DURATION_SCALE, profile.animationScale)
            "Applied ${profile.title}. System animation scales set to ${profile.animationScale}x."
        } catch (_: SecurityException) {
            "Saved ${profile.title} preference locally. Grant WRITE_SECURE_SETTINGS via adb/system image to change global animation scales."
        } catch (e: Exception) {
            "Saved ${profile.title} locally. System setting update failed: ${e.message ?: "unknown error"}."
        }
    }
}
