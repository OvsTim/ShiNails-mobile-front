#import "RCTNativeRNConfig.h"

@interface RCTNativeRNConfig()
@end

@implementation RCTNativeRNConfig

- (id) init {
  return self;
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:(const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeRNConfigSpecJSI>(params);
}

- (NSString *)getENV {
  #if DEV
    NSString *env=@"dev";
  #elif STG
    NSString *env=@"stg";
  #else
    NSString *env=@"prod";
  #endif
  return env;
}

+ (NSString *)moduleName
{
  return @"NativeRNConfig";
}

@end
