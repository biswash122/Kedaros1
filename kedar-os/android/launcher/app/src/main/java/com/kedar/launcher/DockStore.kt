package com.kedar.launcher

import android.content.Context

object DockStore {
    private const val PREFS = "kedar_dock_prefs"
    private const val KEY_PINNED = "pinned_packages"

    private val DEFAULT_PINNED = listOf(
        "com.kedar.gamingcenter",
        "com.kedar.store",
        "com.roblox.client"
    )

    fun getPinned(context: Context): List<String> {
        val raw = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .getString(KEY_PINNED, null) ?: return DEFAULT_PINNED
        return raw.split(',').map { it.trim() }.filter { it.isNotEmpty() }
    }

    fun togglePin(context: Context, packageName: String): List<String> {
        val current = getPinned(context).toMutableList()
        if (current.contains(packageName)) {
            current.remove(packageName)
        } else {
            current.add(packageName)
        }
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_PINNED, current.joinToString(","))
            .apply()
        return current
    }
}
