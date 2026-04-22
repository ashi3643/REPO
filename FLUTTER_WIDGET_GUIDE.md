# LifeOS Native Widget Guide (Vivo Y31)

Since you are bypassing the Play Store and sideloading the APK directly to your Vivo, you can skip the bureaucratic Privacy Policies. Let's get your Home Screen Widget working today.

We are using the `home_widget` package which allows Dart to communicate with Android native widgets. 

## 1. Add Dependency
Add this to your `pubspec.yaml`:
\`\`\`yaml
dependencies:
  flutter:
    sdk: flutter
  home_widget: ^0.3.1+4
\`\`\`

## 2. The Dart Logic (Update Widget & Listen for Clicks)
Add this to your Flutter app (e.g., `lib/widget_manager.dart`):

\`\`\`dart
import 'package:home_widget/home_widget.dart';

class WidgetManager {
  static const String appGroupId = 'YOUR_APP_GROUP_ID'; // Only needed for iOS, but good practice
  static const String androidWidgetName = 'LifeOSWidgetProvider';

  static Future<void> init() async {
    await HomeWidget.setAppGroupId(appGroupId);
    
    // Listen for background clicks (like the 'Mark Taken' button)
    HomeWidget.registerBackgroundCallback(backgroundCallback);
  }

  // This updates the UI on your home screen
  static Future<void> updateWidgetData(String examText, String medStatus) async {
    await HomeWidget.saveWidgetData<String>('exam_text', examText);
    await HomeWidget.saveWidgetData<String>('med_status', medStatus);
    await HomeWidget.updateWidget(name: androidWidgetName);
  }
}

// Global function that fires when you click "Mark Taken" on the widget
@pragma('vm:entry-point')
Future<void> backgroundCallback(Uri? uri) async {
  if (uri?.host == 'mark_taken') {
    // 1. Initialize your SQLite DB connection here
    // 2. Insert the medication taken log into your local database
    // 3. Update the widget data to show ✅
    await WidgetManager.updateWidgetData('Exam in 12 days', 'Morning: ✅');
  }
}
\`\`\`

## 3. Android Native UI (XML)
Create a new file in your Flutter project at: `android/app/src/main/res/layout/widget_layout.xml`

\`\`\`xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#111827" 
    android:orientation="vertical"
    android:padding="16dp">

    <TextView
        android:id="@+id/exam_text"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="Loading..."
        android:textColor="#FFFFFF"
        android:textSize="14sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/med_status"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:text="Morning: ⏳"
        android:textColor="#9CA3AF"
        android:textSize="12sp" />

    <!-- One-Tap Action Button -->
    <Button
        android:id="@+id/btn_mark_taken"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="16dp"
        android:backgroundTint="#10B981"
        android:text="Mark Taken"
        android:textColor="#FFFFFF"
        android:textSize="12sp" />

</LinearLayout>
\`\`\`

## 4. The Android Provider (Kotlin)
Create: `android/app/src/main/kotlin/com/yourpackage/LifeOSWidgetProvider.kt`

\`\`\`kotlin
package com.yourpackage // Change to your app's actual package name!

import android.appwidget.AppWidgetManager
import android.content.Context
import android.content.SharedPreferences
import android.net.Uri
import android.widget.RemoteViews
import es.antonborri.home_widget.HomeWidgetBackgroundIntent
import es.antonborri.home_widget.HomeWidgetLaunchIntent
import es.antonborri.home_widget.HomeWidgetProvider

class LifeOSWidgetProvider : HomeWidgetProvider() {
    override fun onUpdate(context: Context, appWidgetManager: AppWidgetManager, appWidgetIds: IntArray, widgetData: SharedPreferences) {
        appWidgetIds.forEach { widgetId ->
            val views = RemoteViews(context.packageName, R.layout.widget_layout).apply {
                // Read data from Dart
                val examText = widgetData.getString("exam_text", "Exam approaching")
                val medStatus = widgetData.getString("med_status", "Checking...")

                setTextViewText(R.id.exam_text, examText)
                setTextViewText(R.id.med_status, medStatus)

                // Wire up the button to trigger Dart's backgroundCallback("lifeos://mark_taken")
                val backgroundIntent = HomeWidgetBackgroundIntent.getBroadcast(context, Uri.parse("lifeos://mark_taken"))
                setOnClickPendingIntent(R.id.btn_mark_taken, backgroundIntent)
            }
            appWidgetManager.updateAppWidget(widgetId, views)
        }
    }
}
\`\`\`

## 5. Register in AndroidManifest.xml
Inside `android/app/src/main/AndroidManifest.xml`, add the receiver inside the `<application>` tag:

\`\`\`xml
<receiver android:name="LifeOSWidgetProvider" android:exported="true">
    <intent-filter>
        <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
    </intent-filter>
    <meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_info" />
</receiver>
<receiver android:name="es.antonborri.home_widget.HomeWidgetBackgroundReceiver" android:exported="true">
    <intent-filter>
        <action android:name="es.antonborri.home_widget.action.BACKGROUND" />
    </intent-filter>
</receiver>
\`\`\`

Drop these files into your Flutter structure, compile your `app-debug.apk`, tap install from your Vivo's file manager, and you'll have an interactive LifeOS widget working on your home screen right now!
