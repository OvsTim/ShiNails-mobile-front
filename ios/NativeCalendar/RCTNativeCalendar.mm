#import "RCTNativeCalendar.h"
#import <EventKit/EventKit.h>
#import <React/RCTUtils.h>

// Authorized and FullAccess both equal 3; use one constant to avoid duplicate case/value warnings
static const EKAuthorizationStatus kEKCalendarReadGranted = EKAuthorizationStatusAuthorized;

// Single shared instance: iOS 17+ has issues with multiple EKEventStore instances (calaccessd, status stays notDetermined)
static EKEventStore *sharedEventStore(void) {
  static EKEventStore *store = nil;
  static dispatch_once_t once;
  dispatch_once(&once, ^{
    store = [[EKEventStore alloc] init];
  });
  return store;
}

@interface RCTNativeCalendar ()
@property (nonatomic, strong) EKEventStore *eventStore;
@end

@implementation RCTNativeCalendar

- (instancetype)init {
  if (self = [super init]) {
    _eventStore = sharedEventStore();
  }
  return self;
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeCalendarSpecJSI>(params);
}

+ (NSString *)moduleName {
  return @"NativeCalendar";
}

- (EKAuthorizationStatus)currentCalendarAuthorizationStatus {
  return [EKEventStore authorizationStatusForEntityType:EKEntityTypeEvent];
}

- (BOOL)hasCalendarAccess {
  EKAuthorizationStatus status = [self currentCalendarAuthorizationStatus];
  if (status == kEKCalendarReadGranted) {
    return YES;
  }
  if (@available(iOS 17.0, *)) {
    return (status == EKAuthorizationStatusWriteOnly);
  }
  return NO;
}

- (void)checkPermission:(RCTPromiseResolveBlock)resolve
                 reject:(RCTPromiseRejectBlock)reject {
  EKAuthorizationStatus status = [self currentCalendarAuthorizationStatus];
  if (status == EKAuthorizationStatusDenied || status == EKAuthorizationStatusRestricted) {
    resolve(@"denied");
  } else if ([self hasCalendarAccess]) {
    resolve(@"granted");
  } else if (status == EKAuthorizationStatusNotDetermined) {
    resolve(@"undetermined");
  } else {
    resolve(@"undetermined");
  }
}

- (void)requestPermission:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject {
  EKEventStore *eventStore = self.eventStore;
  void (^finish)(BOOL, NSError *) = ^(BOOL granted, NSError *error) {
    dispatch_async(dispatch_get_main_queue(), ^{
      if (error) {
        reject(@"E_CALENDAR_PERMISSION", error.localizedDescription ?: @"Permission request failed", error);
        return;
      }
      resolve(granted ? @"granted" : @"denied");
    });
  };
  // Request must run on main thread (required by EventKit)
  dispatch_async(dispatch_get_main_queue(), ^{
    if (@available(iOS 17.0, *)) {
      [eventStore requestFullAccessToEventsWithCompletion:finish];
    } else {
      [eventStore requestAccessToEntityType:EKEntityTypeEvent completion:finish];
    }
  });
}

- (void)addEvent:(NSString *)title
       startDate:(double)startDate
         endDate:(double)endDate
        location:(NSString *)location
           notes:(NSString *)notes
         resolve:(RCTPromiseResolveBlock)resolve
          reject:(RCTPromiseRejectBlock)reject {
  if (![self hasCalendarAccess]) {
    reject(@"E_CALENDAR_PERMISSION", @"Calendar permission not granted. Request permission first.", nil);
    return;
  }

  EKEvent *event = [EKEvent eventWithEventStore:self.eventStore];
  event.title = title ?: @"";
  event.startDate = [NSDate dateWithTimeIntervalSince1970:startDate / 1000.0];
  event.endDate = [NSDate dateWithTimeIntervalSince1970:endDate / 1000.0];
  if (location.length > 0) {
    event.location = location;
  }
  if (notes.length > 0) {
    event.notes = notes;
  }
  event.calendar = self.eventStore.defaultCalendarForNewEvents;
  if (!event.calendar) {
    event.calendar = [self.eventStore calendarsForEntityType:EKEntityTypeEvent].firstObject;
  }

  if (!event.calendar) {
    reject(@"E_NO_CALENDAR", @"No calendar available", nil);
    return;
  }

  NSError *error = nil;
  BOOL saved = [self.eventStore saveEvent:event span:EKSpanThisEvent commit:YES error:&error];
  if (saved) {
    resolve(nil);
  } else {
    reject(@"E_SAVE_EVENT", error.localizedDescription ?: @"Failed to save event", error);
  }
}

- (void)deleteEvent:(double)startDate
            endDate:(double)endDate
            resolve:(RCTPromiseResolveBlock)resolve
             reject:(RCTPromiseRejectBlock)reject {
  if (![self hasCalendarAccess]) {
    reject(@"E_CALENDAR_PERMISSION", @"Calendar permission not granted. Request permission first.", nil);
    return;
  }

  NSDate *start = [NSDate dateWithTimeIntervalSince1970:startDate / 1000.0];
  NSDate *end = [NSDate dateWithTimeIntervalSince1970:endDate / 1000.0];
  NSPredicate *predicate = [self.eventStore predicateForEventsWithStartDate:start endDate:end calendars:nil];
  NSArray<EKEvent *> *events = [self.eventStore eventsMatchingPredicate:predicate];

  NSError *error = nil;
  for (EKEvent *event in events) {
    if ([event.startDate isEqualToDate:start] && [event.endDate isEqualToDate:end]) {
      BOOL removed = [self.eventStore removeEvent:event span:EKSpanThisEvent commit:YES error:&error];
      if (!removed && error) {
        reject(@"E_DELETE_EVENT", error.localizedDescription ?: @"Failed to delete event", error);
        return;
      }
    }
  }
  resolve(nil);
}

@end
