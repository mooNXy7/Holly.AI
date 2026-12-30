// language: Java, file: OtaProvider.java, target: Android 10+ (minSdk 29, targetSdk 34)
package ai.holly.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;

import java.io.File;
import java.io.FileNotFoundException;

// Read-only provider that exposes the downloaded OTA APK to the system package installer.
public class OtaProvider extends ContentProvider {
    public static final String APK_NAME = "update.apk";

    public static String authority(Context ctx) {
        return ctx.getPackageName() + ".ota";
    }
    public static final String MIME_APK = "application/vnd.android.package-archive";

    public static File otaDir(Context ctx) {
        File dir = new File(ctx.getFilesDir(), "ota");
        if (!dir.exists()) dir.mkdirs();
        return dir;
    }

    public static File apkFile(Context ctx) {
        return new File(otaDir(ctx), APK_NAME);
    }

    public static Uri apkUri(Context ctx) {
        return new Uri.Builder()
            .scheme("content")
            .authority(authority(ctx))
            .appendPath(APK_NAME)
            .build();
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        Context ctx = getContext();
        if (ctx == null) throw new FileNotFoundException("no context");
        if (uri == null || !APK_NAME.equals(uri.getLastPathSegment())) {
            throw new FileNotFoundException("unknown ota resource");
        }
        File f = apkFile(ctx);
        if (!f.exists()) throw new FileNotFoundException("apk not downloaded");
        int flags = (mode != null && mode.contains("w"))
            ? (ParcelFileDescriptor.MODE_READ_WRITE | ParcelFileDescriptor.MODE_TRUNCATE)
            : ParcelFileDescriptor.MODE_READ_ONLY;
        return ParcelFileDescriptor.open(f, flags);
    }

    @Override
    public String getType(Uri uri) {
        return MIME_APK;
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] selectionArgs, String sortOrder) {
        return null;
    }

    @Override
    public Uri insert(Uri uri, ContentValues values) {
        return null;
    }

    @Override
    public int delete(Uri uri, String selection, String[] selectionArgs) {
        return 0;
    }

    @Override
    public int update(Uri uri, ContentValues values, String selection, String[] selectionArgs) {
        return 0;
    }
}
