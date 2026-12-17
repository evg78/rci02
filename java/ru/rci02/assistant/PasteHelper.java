package ru.rci02.assistant;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.provider.Settings;

/** 1.63.0: мост для JS — взвести вставку, проверить, включена ли служба, открыть настройки «Спецвозможностей». */
public class PasteHelper {
    public static void arm(Context c, String text) { arm2(c, text, null); }
    /** text — вопрос; proj — название проекта в Claude (по нему служба узнаёт экран проекта) */
    public static void arm2(Context c, String text, String proj) {
        SharedPreferences p = c.getSharedPreferences("paste", Context.MODE_PRIVATE);
        if (text == null || text.length() == 0) p.edit().remove("text").apply();
        else p.edit().putString("text", text).putLong("ts", System.currentTimeMillis()).putInt("nav", 0).putString("proj", proj == null || proj.length() == 0 ? "Вопросы по ткацким" : proj).putString("report", "Ждёт экран Claude…").apply();
    }
    /** запустить приложение (главный экран), без ссылки */
    public static boolean launch(Activity a, String pkg) {
        try { Intent i = a.getPackageManager().getLaunchIntentForPackage(pkg); if (i == null) return false; i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); a.startActivity(i); return true; }
        catch (Exception e) { return false; }
    }
    public static boolean enabled(Context c) {
        try {
            String s = Settings.Secure.getString(c.getContentResolver(), Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
            if (s == null) return false;
            String pk = c.getPackageName();
            for (String x : s.split(":")) {
                if (x.equalsIgnoreCase(pk + "/" + PasteService.class.getName()) || x.equalsIgnoreCase(pk + "/.PasteService")) return true;
            }
        } catch (Exception e) { }
        return false;
    }
    public static String state(Context c) {
        SharedPreferences p = c.getSharedPreferences("paste", Context.MODE_PRIVATE);
        String rep = p.getString("report", "");
        rep = rep.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n");
        return "{\"enabled\":" + enabled(c) + ",\"pending\":" + (p.getString("text", null) != null) + ",\"done\":" + p.getLong("done", 0) + ",\"report\":\"" + rep + "\"}";
    }
    public static boolean openSettings(Activity a) {
        try { Intent i = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); a.startActivity(i); return true; }
        catch (Exception e) { return false; }
    }
}
