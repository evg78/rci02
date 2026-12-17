package ru.rci02.assistant;

import android.accessibilityservice.AccessibilityService;
import android.content.SharedPreferences;
import android.graphics.Rect;
import android.os.Build;
import android.os.Bundle;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import java.util.ArrayList;

/** 1.63.1: служба «Спецвозможности» — вставляет вопрос из программы в поле сообщения проекта в приложении Claude.
 *  Шаги: (1) если на экране уже открыт проект (видно его название и поле сообщения) — вставить текст;
 *  (2) если видно название проекта в списке — нажать на него; (3) если видно «Проекты»/«Projects» — нажать.
 *  Работает только с com.anthropic.claude, только 3 минуты после отправки из программы, вставляет один раз, ничего не отправляет.
 *  Что увидела и сделала — пишет в отчёт (prefs paste/report), программа его показывает. */
public class PasteService extends AccessibilityService {
    static final String PKG = "com.anthropic.claude";
    private long lastRun = 0, lastClick = 0;

    @Override
    public void onAccessibilityEvent(AccessibilityEvent e) {
        if (e == null || e.getPackageName() == null || !PKG.contentEquals(e.getPackageName())) return;
        SharedPreferences p = getSharedPreferences("paste", MODE_PRIVATE);
        String t = p.getString("text", null);
        if (t == null) return;
        long now = System.currentTimeMillis();
        if (now - p.getLong("ts", 0) > 180000) { p.edit().remove("text").putString("report", "Время вышло (3 мин): проект с полем сообщения так и не появился на экране.").apply(); return; }
        if (now - lastRun < 350) return;
        lastRun = now;
        AccessibilityNodeInfo root = getRootInActiveWindow();
        if (root == null) return;
        String proj = p.getString("proj", "Вопросы по ткацким");
        String pl = proj.toLowerCase();
        ArrayList<AccessibilityNodeInfo> eds = new ArrayList<AccessibilityNodeInfo>();
        ArrayList<AccessibilityNodeInfo> named = new ArrayList<AccessibilityNodeInfo>();
        ArrayList<AccessibilityNodeInfo> projBtn = new ArrayList<AccessibilityNodeInfo>();
        ArrayList<AccessibilityNodeInfo> menu = new ArrayList<AccessibilityNodeInfo>();
        collect(root, eds, named, projBtn, menu, pl, 0);
        StringBuilder rep = new StringBuilder();
        rep.append("Экран Claude: название «").append(proj).append("» ").append(named.isEmpty() ? "не видно" : "видно").append("; полей ввода: ").append(eds.size());
        // поле сообщения: не поиск; из подходящих — нижнее на экране
        AccessibilityNodeInfo best = null; int bestY = -1; Rect r = new Rect();
        for (AccessibilityNodeInfo n : eds) {
            String h = hint(n).toLowerCase();
            rep.append("\n • поле «").append(cut(hint(n), 40)).append("»");
            if (h.contains("поиск") || h.contains("search") || h.contains("найти") || h.contains("filter")) continue;
            n.getBoundsInScreen(r);
            if (r.bottom > bestY) { bestY = r.bottom; best = n; }
        }
        boolean inProject = !named.isEmpty() && best != null;
        if (inProject) {
            CharSequence cur = best.getText();
            boolean hintShown = Boolean.TRUE.equals(call(best, "isShowingHintText"));
            if (cur != null && cur.length() > 0 && !hintShown && !cur.toString().equals(t) && !cur.toString().equals(hint(best))) {
                rep.append("\n→ поле сообщения уже не пустое — не трогаю (вопрос в буфере)");
                p.edit().remove("text").putString("report", rep.toString()).apply(); return;
            }
            best.performAction(AccessibilityNodeInfo.ACTION_FOCUS);
            Bundle b = new Bundle();
            b.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, t);
            boolean ok = best.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, b);
            if (!ok) { best.performAction(AccessibilityNodeInfo.ACTION_CLICK); ok = best.performAction(AccessibilityNodeInfo.ACTION_PASTE); rep.append("\n→ вставка из буфера: ").append(ok ? "да" : "нет"); }
            else rep.append("\n→ вопрос вставлен в поле сообщения проекта");
            if (ok) { p.edit().remove("text").putLong("done", now).putString("report", rep.toString()).apply(); return; }
        }
        // не в проекте: открыть проект из списка или из бокового меню
        if (now - lastClick > 1500) {
            for (AccessibilityNodeInfo n : named) {
                AccessibilityNodeInfo c = clickable(n);
                if (c != null && !c.isEditable()) { c.performAction(AccessibilityNodeInfo.ACTION_CLICK); lastClick = now; rep.append("\n→ нажал на «").append(proj).append("»"); p.edit().putString("report", rep.toString()).apply(); return; }
            }
            int clicks = p.getInt("nav", 0);
            if (named.isEmpty() && !projBtn.isEmpty() && clicks < 3) {
                AccessibilityNodeInfo c = clickable(projBtn.get(0));
                if (c != null) { c.performAction(AccessibilityNodeInfo.ACTION_CLICK); lastClick = now; p.edit().putInt("nav", clicks + 1).apply(); rep.append("\n→ нажал «Проекты»"); }
            } else if (named.isEmpty() && projBtn.isEmpty() && !menu.isEmpty() && clicks < 3) {
                AccessibilityNodeInfo c = clickable(menu.get(0));
                if (c != null) { c.performAction(AccessibilityNodeInfo.ACTION_CLICK); lastClick = now; p.edit().putInt("nav", clicks + 1).apply(); rep.append("\n→ открыл боковое меню"); }
            }
        }
        p.edit().putString("report", rep.toString()).apply();
    }

    private static String hint(AccessibilityNodeInfo n) {
        CharSequence h = null;
        Object o = call(n, "getHintText"); if (o instanceof CharSequence) h = (CharSequence) o;
        if (h == null || h.length() == 0) h = n.getContentDescription();
        if ((h == null || h.length() == 0) && n.getText() != null) h = n.getText();
        return h == null ? "" : h.toString();
    }
    private static Object call(AccessibilityNodeInfo n, String m) {
        if (Build.VERSION.SDK_INT < 26) return null;
        try { return AccessibilityNodeInfo.class.getMethod(m).invoke(n); } catch (Exception e) { return null; }
    }
    private static String cut(String s, int n) { return s.length() > n ? s.substring(0, n) + "…" : s; }
    private static AccessibilityNodeInfo clickable(AccessibilityNodeInfo n) {
        for (int i = 0; n != null && i < 6; i++) { if (n.isClickable()) return n; n = n.getParent(); }
        return null;
    }
    private void collect(AccessibilityNodeInfo n, ArrayList<AccessibilityNodeInfo> eds, ArrayList<AccessibilityNodeInfo> named, ArrayList<AccessibilityNodeInfo> projBtn, ArrayList<AccessibilityNodeInfo> menu, String pl, int depth) {
        if (n == null || depth > 70) return;
        if (n.isVisibleToUser()) {
            if (n.isEditable() && n.isEnabled()) eds.add(n);
            else {
                CharSequence tx = n.getText(), cd = n.getContentDescription();
                String s = ((tx == null ? "" : tx.toString()) + " " + (cd == null ? "" : cd.toString())).trim().toLowerCase();
                if (s.length() > 0) {
                    if (s.contains(pl)) named.add(n);
                    else if (s.equals("проекты") || s.equals("projects")) projBtn.add(n);
                    else if (cd != null && (s.contains("меню") || s.contains("menu") || s.contains("drawer") || s.contains("боков") || s.contains("навигац") || s.contains("sidebar"))) menu.add(n);
                }
            }
        }
        int c = n.getChildCount();
        for (int i = 0; i < c; i++) collect(n.getChild(i), eds, named, projBtn, menu, pl, depth + 1);
    }

    @Override
    public void onInterrupt() { }
}
