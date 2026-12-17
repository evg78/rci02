package ru.rci02.assistant;

import android.app.Activity;
import android.content.Context;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.util.Base64;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

/** 1.64.0: печать через системную службу Android (принтер или «Сохранить как PDF»).
 *  printDoc — исходный файл документа из базы программы (вектор, выбор страниц — в окне печати Android);
 *  printPdf — PDF, собранный программой (base64). */
public class PrintHelper {
    static class FileAdapter extends PrintDocumentAdapter {
        final File f; final String name;
        FileAdapter(File f, String name) { this.f = f; this.name = name; }
        @Override
        public void onLayout(PrintAttributes o, PrintAttributes n, CancellationSignal c, LayoutResultCallback cb, Bundle extras) {
            if (c.isCanceled()) { cb.onLayoutCancelled(); return; }
            cb.onLayoutFinished(new PrintDocumentInfo.Builder(name).setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).build(), true);
        }
        @Override
        public void onWrite(PageRange[] pages, ParcelFileDescriptor dest, CancellationSignal c, WriteResultCallback cb) {
            InputStream in = null; OutputStream out = null;
            try {
                in = new FileInputStream(f); out = new FileOutputStream(dest.getFileDescriptor());
                byte[] buf = new byte[65536]; int r;
                while ((r = in.read(buf)) > 0) { if (c.isCanceled()) { cb.onWriteCancelled(); return; } out.write(buf, 0, r); }
                cb.onWriteFinished(new PageRange[]{ PageRange.ALL_PAGES });
            } catch (Exception e) { cb.onWriteFailed(String.valueOf(e.getMessage())); }
            finally { try { if (in != null) in.close(); } catch (Exception e) { } try { if (out != null) out.close(); } catch (Exception e) { } }
        }
    }
    static String safe(String s) { return s == null ? "" : s.replaceAll("[\\\\/:*?\"<>|\\u0000-\\u001f]", " ").trim(); }
    static String job(String s) { s = safe(s); if (s.length() == 0) s = "RCi02"; return s.length() > 80 ? s.substring(0, 80) : s; }
    static String print(final Activity a, final File f, final String name) {
        if (f == null || !f.exists() || f.length() == 0) return "fail:нет файла";
        a.runOnUiThread(new Runnable() { public void run() {
            try {
                PrintManager pm = (PrintManager) a.getSystemService(Context.PRINT_SERVICE);
                PrintAttributes at = new PrintAttributes.Builder().setColorMode(PrintAttributes.COLOR_MODE_COLOR).build();
                pm.print(job(name), new FileAdapter(f, job(name) + ".pdf"), at);
            } catch (Exception e) { }
        } });
        return "ok";
    }
    /** исходный файл документа: filesDir/docs/<file> (только PDF) */
    public static String printDoc(Activity a, String name, String file) {
        file = safe(file);
        if (file.length() == 0 || file.contains("..") || !file.toLowerCase().endsWith(".pdf")) return "fail:не PDF";
        return print(a, new File(new File(a.getFilesDir(), "docs"), file), name);
    }
    /** PDF, собранный программой */
    public static String printPdf(Activity a, String name, String b64) {
        try {
            byte[] b = Base64.decode(b64, Base64.DEFAULT);
            File dir = new File(a.getCacheDir(), "print"); dir.mkdirs();
            File[] old = dir.listFiles(); if (old != null) for (File x : old) if (System.currentTimeMillis() - x.lastModified() > 3600000) x.delete();
            File f = new File(dir, "p" + System.currentTimeMillis() + ".pdf");
            FileOutputStream o = new FileOutputStream(f); o.write(b); o.close();
            return print(a, f, name);
        } catch (Exception e) { return "fail:" + e.getMessage(); }
    }
}
