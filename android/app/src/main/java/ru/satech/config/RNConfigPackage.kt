package ru.satech.config

import com.facebook.react.BaseReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.model.ReactModuleInfo
import com.facebook.react.module.model.ReactModuleInfoProvider

class RNConfigPackage : BaseReactPackage() {

    override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? =
      if (name == RNConfigModule.NAME) {
        RNConfigModule(reactContext)
      } else {
        null
      }

    override fun getReactModuleInfoProvider() = ReactModuleInfoProvider {
        mapOf(
          RNConfigModule.NAME to ReactModuleInfo(
            name = RNConfigModule.NAME,
            className = RNConfigModule.NAME,
            canOverrideExistingModule = false,
            needsEagerInit = false,
            isCxxModule = false,
            isTurboModule = true
          )
        )
      }
}
