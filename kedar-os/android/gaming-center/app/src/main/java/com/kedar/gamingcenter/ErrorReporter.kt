package com.kedar.gamingcenter

import android.content.Context
import java.io.File
import java.io.PrintWriter
import java.io.StringWriter
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object ErrorReporter {
    private const val LOG_FILE = "kedar_diagnostics.log"

    fun installCrashHandler(context: Context) {
        val appContext = context.applicationContext
        val previous = Thread.getDefaultUncaughtExceptionHandler()
        Thread.setDefaultUncaughtExceptionHandler { thread, throwable ->
            val sw = StringWriter()
            throwable.printStackTrace(PrintWriter(sw))
            append(appContext, "UNCAUGHT EXCEPTION on ${thread.name}:\n$sw")
            previous?.uncaughtException(thread, throwable)
        }
    }

    fun append(context: Context, message: String): File {
        val file = File(context.filesDir, LOG_FILE)
        val ts = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(Date())
        try {
            file.appendText("[$ts] $message\n")
        } catch (_: Exception) {
            // Keep app responsive if storage is full
        }
        return file
    }

    fun readLatest(context: Context): String {
        val file = File(context.filesDir, LOG_FILE)
        return if (file.exists() && file.canRead()) {
            val content = file.readText()
            if (content.length > 4000) content.takeLast(4000) else content
        } else {
            "No diagnostic logs saved yet."
        }
    }
}
