package com.demchotatca.khoahoc;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.*;

/** So manifest.txt trên mạng với bản trong máy, chỉ tải file mới hoặc đã đổi, xóa file đã bỏ. */
public class DongBo {
    public interface Nguon { InputStream mo(String duong, String ma) throws IOException; }
    public interface TienDo { void bao(int xong, int tong); }

    public static class KetQua { public int them, sua, xoa, loi; public long byteTai; }

    static class Muc { String ma; long kichThuoc; }

    private final File goc;
    private final File so;

    /** goc: thư mục chứa web. so: file ghi lại mã của từng file đã có trong máy. */
    public DongBo(File goc, File so) { this.goc = goc; this.so = so; }

    public static Nguon tuMang(final String diaChi) {
        return new Nguon() {
            public InputStream mo(String duong, String ma) throws IOException {
                StringBuilder u = new StringBuilder(diaChi);
                for (String p : duong.split("/")) u.append('/').append(java.net.URLEncoder.encode(p, "UTF-8").replace("+", "%20"));
                HttpURLConnection c = (HttpURLConnection) new URL(u + "?v=" + ma).openConnection();
                c.setConnectTimeout(15000);
                c.setReadTimeout(30000);
                c.setUseCaches(false);
                if (c.getResponseCode() != 200) { c.disconnect(); throw new IOException("HTTP " + c.getResponseCode()); }
                return c.getInputStream();
            }
        };
    }

    public boolean coBanTrongMay() { return new File(goc, "index.html").isFile(); }

    public synchronized KetQua chay(Nguon nguon, TienDo tienDo) throws IOException {
        byte[] b = docHet(nguon.mo("manifest.txt", String.valueOf(System.currentTimeMillis() / 60000)));
        Map<String, Muc> moi = tach(new String(b, "UTF-8"));
        if (!moi.containsKey("index.html")) throw new IOException("manifest không hợp lệ");
        Map<String, Muc> cu = so.isFile() ? tach(new String(docHet(new FileInputStream(so)), "UTF-8")) : new TreeMap<String, Muc>();

        List<String> can = new ArrayList<String>();
        for (Map.Entry<String, Muc> e : moi.entrySet()) {
            Muc m = cu.get(e.getKey());
            File f = tep(e.getKey());
            if (m == null || !m.ma.equals(e.getValue().ma) || !f.isFile() || f.length() != e.getValue().kichThuoc) can.add(e.getKey());
        }
        KetQua kq = new KetQua();
        int i = 0, lienTiep = 0;
        for (String p : can) {
            Muc m = moi.get(p);
            try {
                boolean daCo = cu.containsKey(p);
                tai(nguon, p, m);
                cu.put(p, m);
                kq.byteTai += m.kichThuoc;
                if (daCo) kq.sua++; else kq.them++;
                lienTiep = 0;
            } catch (IOException e) {
                kq.loi++;
                if (++lienTiep >= 3) { kq.loi += can.size() - i - 1; break; }
            }
            i++;
            if (i % 20 == 0) luu(cu);
            if (tienDo != null) tienDo.bao(i, can.size());
        }
        // Chỉ xóa khi đã tải đủ, để bản offline không bị thiếu nửa chừng.
        if (kq.loi == 0) {
            for (String p : new ArrayList<String>(cu.keySet())) {
                if (moi.containsKey(p)) continue;
                File f = tep(p);
                if (f.exists() && !f.delete()) continue;
                cu.remove(p);
                kq.xoa++;
                for (File d = f.getParentFile(); d != null && !d.equals(goc.getCanonicalFile()) && d.delete(); ) d = d.getParentFile();
            }
        }
        luu(cu);
        return kq;
    }

    private void tai(Nguon nguon, String p, Muc m) throws IOException {
        File f = tep(p), tam = new File(so.getParentFile(), "dang-tai.tmp");
        MessageDigest md;
        try { md = MessageDigest.getInstance("SHA-256"); } catch (java.security.NoSuchAlgorithmException e) { throw new IOException(e); }
        InputStream in = nguon.mo(p, m.ma);
        try {
            OutputStream out = new FileOutputStream(tam);
            try {
                byte[] b = new byte[16384];
                long tong = 0;
                for (int n; (n = in.read(b)) > 0; ) {
                    tong += n;
                    if (tong > m.kichThuoc) throw new IOException("sai kích thước " + p);
                    md.update(b, 0, n);
                    out.write(b, 0, n);
                }
            } finally { out.close(); }
        } finally { in.close(); }
        StringBuilder s = new StringBuilder();
        for (byte x : md.digest()) s.append(String.format(Locale.ROOT, "%02x", x & 255));
        if (!s.toString().equals(m.ma)) { tam.delete(); throw new IOException("sai mã " + p); }
        f.getParentFile().mkdirs();
        if (f.exists()) f.delete();
        if (!tam.renameTo(f)) throw new IOException("không ghi được " + p);
    }

    /** Chặn đường dẫn trỏ ra ngoài thư mục web. */
    public File tep(String p) throws IOException {
        File g = goc.getCanonicalFile(), f = new File(g, p).getCanonicalFile();
        if (!f.getPath().startsWith(g.getPath() + File.separator)) throw new IOException("đường dẫn lạ " + p);
        return f;
    }

    static Map<String, Muc> tach(String s) {
        Map<String, Muc> r = new TreeMap<String, Muc>();
        for (String l : s.split("\n")) {
            if (l.isEmpty() || l.charAt(0) == '#') continue;
            String[] c = l.trim().split(" ", 3);
            if (c.length < 3 || c[0].length() != 64) continue;
            Muc m = new Muc();
            m.ma = c[0];
            try { m.kichThuoc = Long.parseLong(c[1]); } catch (NumberFormatException e) { continue; }
            r.put(c[2], m);
        }
        return r;
    }

    private void luu(Map<String, Muc> cu) throws IOException {
        StringBuilder s = new StringBuilder();
        for (Map.Entry<String, Muc> e : cu.entrySet()) s.append(e.getValue().ma).append(' ').append(e.getValue().kichThuoc).append(' ').append(e.getKey()).append('\n');
        File t = new File(so.getPath() + ".moi");
        OutputStream o = new FileOutputStream(t);
        try { o.write(s.toString().getBytes("UTF-8")); } finally { o.close(); }
        if (!t.renameTo(so)) { so.delete(); if (!t.renameTo(so)) throw new IOException("không lưu được sổ"); }
    }

    static byte[] docHet(InputStream in) throws IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return o.toByteArray();
        } finally { in.close(); }
    }
}
