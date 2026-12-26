package com.kedar.store

import android.os.Build

object CompatibilityChecker {

    fun check(app: StoreApp, deviceSdk: Int = Build.VERSION.SDK_INT, deviceAbis: Array<String> = Build.SUPPORTED_ABIS): CompatibilityResult {
        val sdkOk = deviceSdk >= app.minSdkVersion
        val abiUniversal = app.supportedAbis.isEmpty() || app.supportedAbis.any { it.equals("universal", ignoreCase = true) }
        val abiOk = abiUniversal || app.supportedAbis.any { appAbi ->
            deviceAbis.any { devAbi -> devAbi.equals(appAbi, ignoreCase = true) }
        }

        if (!sdkOk) {
            return CompatibilityResult(
                compatible = false,
                summary = "Incompatible Android version (requires API ${app.minSdkVersion}, device has API $deviceSdk)",
                testingNote = "Blocked: never spoof build.prop version to bypass API requirements."
            )
        }

        if (!abiOk) {
            return CompatibilityResult(
                compatible = false,
                summary = "Incompatible CPU architecture (app: ${app.supportedAbis.joinToString()}, device: ${deviceAbis.joinToString()})",
                testingNote = "Native translation is not guaranteed on x86_64."
            )
        }

        return CompatibilityResult(
            compatible = true,
            summary = "API & ABI compatible (min API ${app.minSdkVersion}, ${app.supportedAbis.joinToString()})",
            testingNote = "Runtime gaming performance on Celeron N3050 / Intel HD 400 / 2 GB RAM is NOT TESTED until run on device."
        )
    }
}
