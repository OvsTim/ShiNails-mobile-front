package ru.satech.config

import android.Manifest
import android.content.ContentUris
import android.content.ContentValues
import android.content.pm.PackageManager
import android.net.Uri
import android.provider.CalendarContract
import androidx.core.content.ContextCompat
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.modules.core.PermissionAwareActivity
import com.facebook.react.modules.core.PermissionListener
import java.util.TimeZone

class CalendarModule(reactContext: ReactApplicationContext) : NativeCalendarSpec(reactContext) {

    companion object {
        const val NAME = "NativeCalendar"
        private const val PERMISSION_REQUEST_CODE = 1001

        private val CALENDAR_PERMISSIONS = arrayOf(
            Manifest.permission.READ_CALENDAR,
            Manifest.permission.WRITE_CALENDAR,
        )
    }

    override fun getName() = NAME

    override fun checkPermission(promise: Promise) {
        val status = when {
            hasCalendarPermission() -> "granted"
            shouldShowRequestRationale() -> "denied"
            else -> "undetermined"
        }
        promise.resolve(status)
    }

    override fun requestPermission(promise: Promise) {
        if (hasCalendarPermission()) {
            promise.resolve("granted")
            return
        }
        val activity = currentActivity
        if (activity !is PermissionAwareActivity) {
            promise.reject("E_NO_ACTIVITY", "Current activity does not support permission requests")
            return
        }
        activity.requestPermissions(CALENDAR_PERMISSIONS, PERMISSION_REQUEST_CODE,
            PermissionListener { requestCode, permissions, grantResults ->
                if (requestCode != PERMISSION_REQUEST_CODE) return@PermissionListener false
                val allGranted = grantResults.isNotEmpty() &&
                    grantResults.all { it == PackageManager.PERMISSION_GRANTED }
                promise.resolve(if (allGranted) "granted" else "denied")
                true
            })
    }

    override fun addEvent(
        title: String,
        startDate: Double,
        endDate: Double,
        location: String?,
        notes: String?,
        promise: Promise
    ) {
        if (!hasCalendarPermission()) {
            promise.reject("E_CALENDAR_PERMISSION", "Calendar permission not granted")
            return
        }
        try {
            val startMillis = startDate.toLong()
            val endMillis = endDate.toLong()
            val values = ContentValues().apply {
                put(CalendarContract.Events.DTSTART, startMillis)
                put(CalendarContract.Events.DTEND, endMillis)
                put(CalendarContract.Events.TITLE, title ?: "")
                put(CalendarContract.Events.EVENT_TIMEZONE, TimeZone.getDefault().id)
                put(CalendarContract.Events.CALENDAR_ID, getDefaultCalendarId())
                location?.takeIf { it.isNotEmpty() }?.let { put(CalendarContract.Events.EVENT_LOCATION, it) }
                notes?.takeIf { it.isNotEmpty() }?.let { put(CalendarContract.Events.DESCRIPTION, it) }
            }
            val uri = reactApplicationContext.contentResolver.insert(CalendarContract.Events.CONTENT_URI, values)
            if (uri != null) {
                promise.resolve(null)
            } else {
                promise.reject("E_SAVE_EVENT", "Failed to save event")
            }
        } catch (e: Exception) {
            promise.reject("E_SAVE_EVENT", e.message, e)
        }
    }

    override fun deleteEvent(startDate: Double, endDate: Double, promise: Promise) {
        if (!hasCalendarPermission()) {
            promise.reject("E_CALENDAR_PERMISSION", "Calendar permission not granted")
            return
        }
        try {
            val startMillis = startDate.toLong()
            val endMillis = endDate.toLong()
            val projection = arrayOf(CalendarContract.Events._ID)
            val selection = "${CalendarContract.Events.DTSTART} = ? AND ${CalendarContract.Events.DTEND} = ?"
            val selectionArgs = arrayOf(startMillis.toString(), endMillis.toString())
            reactApplicationContext.contentResolver.query(
                CalendarContract.Events.CONTENT_URI,
                projection,
                selection,
                selectionArgs,
                null
            )?.use { cursor ->
                while (cursor.moveToNext()) {
                    val eventId = cursor.getLong(0)
                    val deleteUri = ContentUris.withAppendedId(CalendarContract.Events.CONTENT_URI, eventId)
                    reactApplicationContext.contentResolver.delete(deleteUri, null, null)
                }
                promise.resolve(null)
            } ?: promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("E_DELETE_EVENT", e.message, e)
        }
    }

    private fun hasCalendarPermission(): Boolean {
        return CALENDAR_PERMISSIONS.all { permission ->
            ContextCompat.checkSelfPermission(reactApplicationContext, permission) == PackageManager.PERMISSION_GRANTED
        }
    }

    private fun shouldShowRequestRationale(): Boolean {
        val activity = currentActivity ?: return false
        if (activity !is PermissionAwareActivity) return false
        return CALENDAR_PERMISSIONS.any { activity.shouldShowRequestPermissionRationale(it) }
    }

    private fun getDefaultCalendarId(): Long {
        val projection = arrayOf(CalendarContract.Calendars._ID)
        val uri = CalendarContract.Calendars.CONTENT_URI.buildUpon()
            .appendQueryParameter(CalendarContract.Calendars.ACCOUNT_NAME, "")
            .appendQueryParameter(CalendarContract.Calendars.ACCOUNT_TYPE, "")
            .build()
        reactApplicationContext.contentResolver.query(uri, projection, null, null, null)?.use { cursor ->
            if (cursor.moveToFirst()) {
                return cursor.getLong(0)
            }
        }
        return 1L
    }
}
