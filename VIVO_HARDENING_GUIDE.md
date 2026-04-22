# Vivo Y31 (Funtouch OS) Hardening Guide

To make the "Unstoppable Med-Loop" absolutely bulletproof on your Vivo Y31, you must add these exact permission checks in your Flutter code before you deploy the APK.

## 1. The `alarm` Package (Preferred over android_alarm_manager_plus)
For 2026 Android standards, use the `alarm` package. It handles audio, vibrations, and seamlessly bypasses "Do Not Disturb" and silent modes for escalations. 

**pubspec.yaml:**
\`\`\`yaml
dependencies:
  alarm: ^4.0.0
\`\`\`

## 2. Schedule Exact Alarms (Android 13+)
Android 12/13 introduced restricted background alarm scheduling. 

**Modify `android/app/src/main/AndroidManifest.xml`:**
\`\`\`xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <!-- Add these two lines for exact Native Alarms -->
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />
    <uses-permission android:name="android.permission.USE_EXACT_ALARM" />
    
    <!-- Existing permissions -->
</manifest>
\`\`\`

## 3. Battery Whitelisting (Ignore Optimizations)
Funtouch OS will literally kill your Flutter background isolate if it triggers a wakelock without this explicitly turned on by the user.

**Dart Code (`lib/permissions.dart`):**
We use the `permission_handler` package.
\`\`\`dart
import 'package:permission_handler/permission_handler.dart';

Future<void> requestBatteryOptimizationBypass() async {
  if (await Permission.ignoreBatteryOptimizations.isDenied) {
    // Pops system dialog asking the user to 
    // select "Let app always run in background" (Allow background activity)
    await Permission.ignoreBatteryOptimizations.request();
  }
}
\`\`\`

## 4. The iManager App Freezer Bypass (CRITICAL FOR VIVO)
Funtouch OS has an aggressive "App Freezer" that kills apps even if battery optimizations are ignored. Your Vivo Y31 version of iManager may look different than standard guides.

**Instructions based on your Vivo Y31 iManager:**
1. Open **iManager**.
2. Tap on the **Utility tools** tab at the bottom right.
3. Under *System tools*, tap on **Battery management**.
4. Look for **High background power consumption** or **Background power consumption management**.
5. Find **LifeOS** in the list and set it to **"Allow high background power consumption"** (this prevents Funtouch from "freezing" the app).

If you still can't find it, go to your phone's main **Settings > Apps > LifeOS > Battery** and ensure it is set to **"Unrestricted"**.

## 5. Display Over Other Apps (SYSTEM_ALERT_WINDOW)
Because you want the MedLoop to override the screen and block other apps until you snooze/complete it, you need to draw over other apps via `system_alert_window`.

**Modify `android/app/src/main/AndroidManifest.xml`:**
\`\`\`xml
<!-- Required to draw the Faux Funtouch OS Lockscreen -->
<uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
\`\`\`

**Dart Code (`lib/permissions.dart`):**
\`\`\`dart
import 'package:permission_handler/permission_handler.dart';

Future<void> requestSystemOverlayPermission() async {
  if (await Permission.systemAlertWindow.isDenied) {
    // Deep links the user directly into the Funtouch OS 
    // "Display over other apps" settings list.
    await Permission.systemAlertWindow.request();
  }
}
\`\`\`

## Final Initialization Loop
In your `main.dart`, before you launch, run this initialization check:

\`\`\`dart
import 'package:alarm/alarm.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // 1. Force the Wakelock/Battery Bypass
  await requestBatteryOptimizationBypass();
  
  // 2. Force the Overlay Permission
  await requestSystemOverlayPermission();
  
  // 3. Initialize your exact alarms using the industry standard package
  await Alarm.init();

  runApp(MyApp());
}
\`\`\`
