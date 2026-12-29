package com.demchotatca.khoahoc;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.*;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.io.*;
import java.util.HashMap;
import java.util.Map;

public class ManHinh extends Activity {
    static final String WEB = "https://demchotatca.github.io/hihi2/";
    static final String KHO = "https://raw.githubusercontent.com/demchotatca/hihi2/main";
    /** Địa chỉ giả, app tự trả file trong máy cho địa chỉ này. */
    static final String MAY = "https://offline.khoahoc.invalid/";

    private WebView web;
    private TextView chu;
    private Button nut;
    private SharedPreferences nho;
    private DongBo dongBo;
    private boolean offline;
    private volatile boolean dangTai;
    private long lanCuoi;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        nho = getSharedPreferences("khoahoc", 0);
        dongBo = new DongBo(new File(getFilesDir(), "web"), new File(getFilesDir(), "so.txt"));

        float d = getResources().getDisplayMetrics().density;
        LinearLayout doc = new LinearLayout(this);
        doc.setOrientation(LinearLayout.VERTICAL);
        doc.setBackgroundColor(Color.WHITE);
        web = new WebView(this);
        doc.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        LinearLayout day = new LinearLayout(this);
        day.setGravity(Gravity.CENTER_VERTICAL);
        day.setBackgroundColor(Color.rgb(240, 242, 247));
        chu = new TextView(this);
        chu.setTextSize(13);
        chu.setTextColor(Color.rgb(70, 74, 85));
        chu.setPadding((int) (14 * d), 0, (int) (8 * d), 0);
        chu.setGravity(Gravity.CENTER_VERTICAL);
        chu.setMaxLines(2);
        chu.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { capNhat(true); } });
        day.addView(chu, new LinearLayout.LayoutParams(0, -1, 1));
        nut = new Button(this, null, android.R.attr.borderlessButtonStyle);
        nut.setAllCaps(false);
        nut.setTextSize(14);
        nut.setTextColor(Color.rgb(20, 73, 196));
        nut.setOnClickListener(new View.OnClickListener() { public void onClick(View v) { doiCheDo(); } });
        day.addView(nut, new LinearLayout.LayoutParams(-2, -1));
        doc.addView(day, new LinearLayout.LayoutParams(-1, (int) (46 * d)));
        setContentView(doc);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new Khach());
        web.setDownloadListener(new DownloadListener() {
            public void onDownloadStart(String u, String a, String c, String m, long l) { moNgoai(Uri.parse(u)); }
        });

        offline = nho.getBoolean("offline", false) || !coMang();
        if (!dongBo.coBanTrongMay()) giaiNen(); else batDau(b);
    }

    private void batDau(Bundle b) {
        if (b == null || web.restoreState(b) == null) web.loadUrl((offline ? MAY : WEB) + "index.html");
        else offline = b.getBoolean("offline");
        veNut();
        capNhat(false);
    }

    /** Lần mở đầu tiên: chép bản kèm trong app ra thư mục, để dùng được ngay cả khi chưa có mạng. */
    private void giaiNen() {
        chu.setText("Đang chuẩn bị bài học...");
        new Thread() { public void run() {
            try {
                dongBo.chay(new DongBo.Nguon() {
                    public InputStream mo(String p, String ma) throws IOException { return getAssets().open("web/" + p); }
                }, null);
            } catch (IOException e) { /* sẽ tải từ mạng */ }
            runOnUiThread(new Runnable() { public void run() { if (!isFinishing()) batDau(null); } });
        } }.start();
    }

    private boolean coMang() {
        NetworkInfo n = ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).getActiveNetworkInfo();
        return n != null && n.isConnected();
    }

    private void veNut() { nut.setText(offline ? "Offline ⇄" : "Online ⇄"); }

    private String trangHienTai() {
        String u = web.getUrl();
        if (u != null && u.startsWith(WEB)) return u.substring(WEB.length());
        if (u != null && u.startsWith(MAY)) return u.substring(MAY.length());
        return "index.html";
    }

    private void doiCheDo() {
        String p = trangHienTai();
        offline = !offline;
        nho.edit().putBoolean("offline", offline).apply();
        veNut();
        chu.setText(offline ? "Đang xem bản trong máy" : "Đang xem bản trên web");
        web.loadUrl((offline ? MAY : WEB) + p);
    }

    /** Vào web không được thì tự chuyển sang bản trong máy, không đổi lựa chọn đã lưu. */
    private void chuyenVeMay(String url) {
        if (offline) return;
        offline = true;
        veNut();
        chu.setText("Chưa vào được web, đang xem bản trong máy");
        web.loadUrl(MAY + (url.startsWith(WEB) ? url.substring(WEB.length()) : "index.html"));
    }

    private void capNhat(final boolean tuBam) {
        if (dangTai) return;
        if (!coMang()) { chu.setText("Không có mạng, đang xem bản trong máy"); return; }
        dangTai = true;
        lanCuoi = System.currentTimeMillis();
        if (tuBam) chu.setText("Đang kiểm tra bản mới...");
        new Thread() { public void run() {
            String t;
            boolean doi = false;
            try {
                DongBo.KetQua k = dongBo.chay(DongBo.tuMang(KHO), new DongBo.TienDo() {
                    public void bao(final int x, final int n) { hien("Đang tải " + x + "/" + n + " file"); }
                });
                doi = k.them + k.sua + k.xoa > 0;
                if (k.loi > 0) t = "Còn " + k.loi + " file chưa tải được, bấm đây để thử lại";
                else if (doi) t = "Đã cập nhật: thêm " + k.them + ", sửa " + k.sua + ", xóa " + k.xoa + " file";
                else t = "Bản trong máy là mới nhất";
            } catch (IOException e) { t = "Chưa kiểm tra được bản mới, bấm đây để thử lại"; }
            dangTai = false;
            hien(t);
            if (doi) runOnUiThread(new Runnable() { public void run() { if (offline && !isFinishing()) web.reload(); } });
        } }.start();
    }

    private void hien(final String t) {
        runOnUiThread(new Runnable() { public void run() { chu.setText(t); } });
    }

    private void moNgoai(Uri u) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (RuntimeException e) { chu.setText("Không mở được link này"); }
    }

    @Override protected void onResume() {
        super.onResume();
        if (lanCuoi > 0 && System.currentTimeMillis() - lanCuoi > 10 * 60 * 1000) capNhat(false);
    }

    @Override protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        web.saveState(b);
        b.putBoolean("offline", offline);
    }

    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }

    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    private static final Map<String, String> LOAI = new HashMap<String, String>();
    static {
        String[] l = {"html", "text/html", "css", "text/css", "js", "text/javascript", "md", "text/plain", "txt", "text/plain", "png", "image/png",
            "jpg", "image/jpeg", "jpeg", "image/jpeg", "gif", "image/gif", "webp", "image/webp", "svg", "image/svg+xml", "woff2", "font/woff2",
            "mp3", "audio/mpeg", "mp4", "video/mp4", "json", "application/json", "pdf", "application/pdf"};
        for (int i = 0; i < l.length; i += 2) LOAI.put(l[i], l[i + 1]);
    }

    private class Khach extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            String u = r.getUrl().toString();
            if (!u.startsWith(MAY)) return null;
            String p = r.getUrl().getPath().substring(1);
            if (p.isEmpty()) p = "index.html";
            String m = LOAI.get(p.substring(p.lastIndexOf('.') + 1).toLowerCase(java.util.Locale.ROOT));
            if (m == null) m = "application/octet-stream";
            try {
                return new WebResourceResponse(m, m.startsWith("text/") ? "utf-8" : null, new FileInputStream(dongBo.tep(p)));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(),
                    new ByteArrayInputStream(new byte[] {'4', '0', '4'}));
            }
        }

        @SuppressWarnings("deprecation")
        @Override public boolean shouldOverrideUrlLoading(WebView v, String u) {
            if (u.startsWith(WEB) || u.startsWith(MAY)) return false;
            if (u.startsWith("https://") || u.startsWith("http://")) moNgoai(Uri.parse(u));
            return true;
        }

        @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (r.isForMainFrame()) chuyenVeMay(r.getUrl().toString());
        }

        @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse e) {
            if (r.isForMainFrame()) chuyenVeMay(r.getUrl().toString());
        }
    }
}
