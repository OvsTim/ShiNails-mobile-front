package ru.satech.config

import com.shinails.app.BuildConfig
import com.facebook.react.bridge.ReactApplicationContext

class RNConfigModule(reactContext: ReactApplicationContext) : NativeRNConfigSpec(reactContext) {

    companion object {
        const val NAME = "NativeRNConfig"
    }

    override fun getName() = NAME

    override fun getENV(): String {
        return BuildConfig.FLAVOR
    }
}
