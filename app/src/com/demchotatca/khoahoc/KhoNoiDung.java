package com.demchotatca.khoahoc;

import java.io.*;
import java.net.*;
import java.security.*;
import java.util.*;

/** Immutable, verified file blobs. Downloads survive process exit; activate only a complete manifest. */
public final class KhoNoiDung {
 public interface Nguon { InputStream mo(String path) throws IOException; }
 public interface TienDo { void bao(int done,int total); }
 public static final class TrangThai { public int done,total;public boolean pending,ready; }
 static final class Muc { final String hash;final long size;Muc(String h,long s){hash=h;size=s;} }
 static final class Ban { final String text;final Map<String,Muc> files;final long version;
  Ban(String t)throws IOException {text=t;Map<String,Muc> out=new LinkedHashMap<String,Muc>();long v=0;
   for(String l:t.split("\n")){l=l.trim();if(l.startsWith("#phienban ")){try{v=Long.parseLong(l.substring(10).trim());}catch(NumberFormatException e){throw new IOException("Sai phiên bản",e);}}if(l.isEmpty()||l.startsWith("#"))continue;
    String[] c=l.split(" ",3);if(c.length!=3||!c[0].matches("[a-f0-9]{64}")||!pathOK(c[2]))throw new IOException("Danh sách file không hợp lệ");long size;try{size=Long.parseLong(c[1]);}catch(NumberFormatException e){throw new IOException(e);}if(size<0||size>536870912L||out.put(c[2],new Muc(c[0],size))!=null)throw new IOException("File không hợp lệ");if(out.size()>20000)throw new IOException("Danh sách quá lớn");
   }if(!out.containsKey("index.html"))throw new IOException("Thiếu trang đầu");files=Collections.unmodifiableMap(out);version=v;
  }
 }
 private final File root,blobs,activeFile,targetFile,readyFile;
 private final Nguon bundled;
 private final Ban base;
 private final Map<String,String> baseHash=new HashMap<String,String>();
 private volatile Ban active;
 private final Object updateLock=new Object();
 public KhoNoiDung(File dir,Nguon source)throws IOException {
  root=dir;blobs=new File(dir,"blobs");activeFile=new File(dir,"active.txt");targetFile=new File(dir,"target.txt");readyFile=new File(dir,"ready.txt");bundled=source;blobs.mkdirs();
  base=new Ban(text(source.mo("manifest.txt"),2*1024*1024));for(Map.Entry<String,Muc> e:base.files.entrySet())baseHash.put(e.getValue().hash,e.getKey());
  Ban saved=readBan(activeFile);active=saved!=null&&saved.version>=base.version?saved:base;
  // A fully downloaded update may have finished just before the previous process exited.
  apDung();
 }
 public static boolean pathOK(String p){if(p.isEmpty()||p.startsWith("/")||p.indexOf('\\')>=0||p.indexOf(':')>=0||p.indexOf('?')>=0||p.indexOf('#')>=0||p.indexOf('\0')>=0)return false;for(String x:p.split("/",-1))if(x.isEmpty()||x.equals(".")||x.equals(".."))return false;return true;}
 public InputStream mo(String p)throws IOException {Ban a=active;if(p.equals("manifest.txt"))return new ByteArrayInputStream(a.text.getBytes("UTF-8"));Muc m=a.files.get(p);if(m==null)throw new FileNotFoundException(p);File f=new File(blobs,m.hash);if(f.isFile()&&f.length()==m.size)return new FileInputStream(f);String path=baseHash.get(m.hash);if(path!=null)return bundled.mo(path);throw new FileNotFoundException(p);}
 public TrangThai trangThai()throws IOException {Ban target=readBan(readyFile);boolean ready=target!=null;if(target==null)target=readBan(targetFile);TrangThai s=new TrangThai();s.pending=target!=null;s.ready=ready;if(target==null)target=active;s.total=target.files.size();Set<String> verified=new HashSet<String>();for(Muc m:target.files.values())if(co(m,verified))s.done++;return s;}
 public boolean tai(Nguon net,TienDo progress)throws IOException {synchronized(updateLock){
  Ban target=new Ban(text(net.mo("manifest.txt"),2*1024*1024));if(target.version<base.version||target.version<active.version)throw new IOException("Máy chủ đang trả bản cũ; giữ bản trong máy");
  Ban pending=readBan(targetFile);if(pending!=null&&target.version<pending.version)throw new IOException("Máy chủ trả bản cũ; vẫn giữ các file đã tải");
  atomic(targetFile,target.text.getBytes("UTF-8"));Set<String> verified=new HashSet<String>();Set<String> have=new HashSet<String>();int done=0,total=target.files.size();
  for(Map.Entry<String,Muc> e:target.files.entrySet())if(co(e.getValue(),verified)){have.add(e.getKey());done++;}
  if(progress!=null)progress.bao(done,total);
  if(target.text.equals(active.text)&&have.size()==total){targetFile.delete();readyFile.delete();return false;}
  for(Map.Entry<String,Muc> e:target.files.entrySet())if(!have.contains(e.getKey())){Muc m=e.getValue();if(!co(m,verified))download(net,e.getKey(),m);verified.add(m.hash);done++;if(progress!=null)progress.bao(done,total);}
  atomic(readyFile,target.text.getBytes("UTF-8"));return true;
 }}
 public boolean apDung()throws IOException {synchronized(updateLock){Ban ready=readBan(readyFile);if(ready==null)return false;if(ready.version<base.version||ready.version<active.version){readyFile.delete();return false;}
  Set<String> verified=new HashSet<String>();for(Muc m:ready.files.values())if(!co(m,verified))return false;
  atomic(activeFile,ready.text.getBytes("UTF-8"));active=ready;readyFile.delete();targetFile.delete();
  Set<String> keep=new HashSet<String>();for(Muc m:ready.files.values())keep.add(m.hash);File[] list=blobs.listFiles();if(list!=null)for(File f:list)if(f.isFile()&&!keep.contains(f.getName()))f.delete();
  return true;
 }}
 private boolean co(Muc m,Set<String> verified)throws IOException {String bp=baseHash.get(m.hash);if(bp!=null&&base.files.get(bp).size==m.size)return true;if(verified.contains(m.hash))return true;File f=new File(blobs,m.hash);if(!f.isFile()||f.length()!=m.size)return false;if(!sha(new FileInputStream(f)).equals(m.hash))return false;verified.add(m.hash);return true;}
 private void download(Nguon src,String path,Muc m)throws IOException {File part=new File(blobs,m.hash+".part");MessageDigest digest=md();long count=0;try{
  InputStream in=src.mo(path);try{FileOutputStream out=new FileOutputStream(part);try{byte[] b=new byte[32768];for(int n;(n=in.read(b))!=-1;){count+=n;if(count>m.size)throw new IOException("Sai kích thước "+path);out.write(b,0,n);digest.update(b,0,n);}out.flush();out.getFD().sync();}finally{out.close();}}finally{in.close();}
  if(count!=m.size||!hex(digest.digest()).equals(m.hash))throw new IOException("File tải chưa đúng: "+path);
  // Rename is the per-file checkpoint: complete files never need a second download.
  if(!part.renameTo(new File(blobs,m.hash)))throw new IOException("Không lưu được "+path);
 }finally{part.delete();}}
 private static MessageDigest md()throws IOException {try{return MessageDigest.getInstance("SHA-256");}catch(NoSuchAlgorithmException e){throw new IOException(e);}}
 static String sha(InputStream in)throws IOException {MessageDigest d=md();try{byte[] b=new byte[32768];for(int n;(n=in.read(b))!=-1;)d.update(b,0,n);}finally{in.close();}return hex(d.digest());}
 private static String hex(byte[] b){StringBuilder s=new StringBuilder();for(byte x:b)s.append(String.format(Locale.ROOT,"%02x",x&255));return s.toString();}
 private Ban readBan(File f)throws IOException {if(!f.isFile())return null;try{return new Ban(text(new FileInputStream(f),2*1024*1024));}catch(IOException e){return null;}}
 private static String text(InputStream in,int max)throws IOException {try{ByteArrayOutputStream b=new ByteArrayOutputStream();byte[] buf=new byte[16384];for(int n;(n=in.read(buf))!=-1;){if(b.size()+n>max)throw new IOException("File quá lớn");b.write(buf,0,n);}return b.toString("UTF-8");}finally{in.close();}}
 private static void atomic(File path,byte[] bytes)throws IOException {path.getParentFile().mkdirs();File tmp=new File(path.getPath()+".tmp");FileOutputStream out=new FileOutputStream(tmp);try{out.write(bytes);out.flush();out.getFD().sync();}finally{out.close();}if(!tmp.renameTo(path))throw new IOException("Không lưu được mốc cập nhật");}
 public static Nguon mang(final String base){return new Nguon(){public InputStream mo(String p)throws IOException {if(!pathOK(p))throw new IOException("Đường dẫn không hợp lệ");StringBuilder u=new StringBuilder(base);for(String part:p.split("/"))u.append('/').append(URLEncoder.encode(part,"UTF-8").replace("+","%20"));final HttpURLConnection c=(HttpURLConnection)new URL(u+"?v="+System.currentTimeMillis()).openConnection();c.setConnectTimeout(12000);c.setReadTimeout(30000);c.setUseCaches(false);int code=c.getResponseCode();if(code!=200){c.disconnect();throw new IOException("HTTP "+code);}return new FilterInputStream(c.getInputStream()){@Override public void close()throws IOException{try{super.close();}finally{c.disconnect();}}};}};}
}
