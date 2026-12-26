package com.kedar.launcher

import android.app.WallpaperManager
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.net.Uri
import android.widget.Toast

object WallpaperManagerHelper {

    fun openSystemWallpaperPicker(context: Context) {
        try {
            val intent = Intent(Intent.ACTION_SET_WALLPAPER)
            context.startActivity(Intent.createChooser(intent, "Choose KEDAR Wallpaper"))
        } catch (e: Exception) {
            Toast.makeText(context, "Wallpaper picker unavailable: ${e.message}", Toast.LENGTH_SHORT).show()
        }
    }

    fun applyFromUri(context: Context, uri: Uri): Boolean {
        return try {
            val stream = context.contentResolver.openInputStream(uri) ?: return false
            stream.use {
                val bmp = BitmapFactory.decodeStream(it) ?: return false
                WallpaperManager.getInstance(context).setBitmap(bmp)
                true
            }
        } catch (_: Exception) {
            false
        }
    }
}
