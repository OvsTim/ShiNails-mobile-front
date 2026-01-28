package ru.satech.config

import android.content.Intent
import com.shinail.app.BuildConfig
import com.facebook.react.bridge.ReactApplicationContext

class RNConfigModule(reactContext: ReactApplicationContext) : NativeRNConfigSpec(reactContext) {

    companion object {
        const val NAME = "NativeRNConfig"
    }

    override fun getName() = NAME

    override fun getENV(): String {
        return BuildConfig.FLAVOR
    }

    override fun restart() {
        val intent = reactApplicationContext.packageManager.getLaunchIntentForPackage(reactApplicationContext.packageName)
        if (intent != null) {
            val mainIntent = Intent.makeRestartActivityTask(intent.component)
            reactApplicationContext.startActivity(mainIntent)
            Runtime.getRuntime().exit(0)
        }
    }
}
