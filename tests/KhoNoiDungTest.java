package com.demchotatca.khoahoc;
import java.io.*;import java.nio.file.*;import java.util.*;import java.security.*;
public final class KhoNoiDungTest {
 static final class Source implements KhoNoiDung.Nguon {final LinkedHashMap<String,byte[]> files=new LinkedHashMap<String,byte[]>();final List<String> reads=new ArrayList<String>();int version=1,crashAt=-1;String bad=null;
  public InputStream mo(String p)throws IOException {if(p.equals("manifest.txt"))return new ByteArrayInputStream(manifest());reads.add(p);if(reads.size()==crashAt)throw new AssertionError("simulated process exit");byte[] bytes=files.get(p);if(bytes==null)throw new FileNotFoundException(p);return new ByteArrayInputStream(p.equals(bad)?"corrupt".getBytes("UTF-8"):bytes);}
  byte[] manifest()throws IOException {StringBuilder s=new StringBuilder("#phienban "+version+"\n");for(Map.Entry<String,byte[]> e:files.entrySet())s.append(KhoNoiDung.sha(new ByteArrayInputStream(e.getValue()))).append(' ').append(e.getValue().length).append(' ').append(e.getKey()).append('\n');return s.toString().getBytes("UTF-8");}
  Source add(String p,String v)throws IOException {files.put(p,v.getBytes("UTF-8"));return this;}
 }
 static void check(boolean ok,String message){if(!ok)throw new AssertionError(message);}
 static String read(KhoNoiDung k,String p)throws IOException {ByteArrayOutputStream out=new ByteArrayOutputStream();InputStream in=k.mo(p);try{byte[] b=new byte[64];for(int n;(n=in.read(b))!=-1;)out.write(b,0,n);}finally{in.close();}return out.toString("UTF-8");}
 public static void main(String[] args)throws Exception {
  File user=Files.createTempDirectory("offline-resume-").toFile();File cache=new File(user,"content");File save=new File(user,"app1.json");Files.write(save.toPath(),"player-save".getBytes("UTF-8"));
  Source base=new Source().add("index.html","base");Source net=new Source();net.version=2;net.add("index.html","new");for(int i=1;i<100;i++)net.add(String.format("file%03d.txt",i),"content-"+i);net.crashAt=27;
  KhoNoiDung store=new KhoNoiDung(cache,base);try{store.tai(net,null);throw new AssertionError("exit expected");}catch(AssertionError e){check(e.getMessage().contains("simulated"),"correct interruption");}
  check(store.trangThai().done==26,"exactly 26 durable files");check(read(store,"index.html").equals("base"),"old version stays active during interrupted update");
  net.crashAt=-1;net.reads.clear();store=new KhoNoiDung(cache,base);store.tai(net,null);check(net.reads.size()==74,"only 74 remaining files downloaded");check(net.reads.get(0).equals("file026.txt"),"resume from file 27");check(store.apDung(),"complete version activates");check(read(store,"index.html").equals("new"),"new index available");
  net.reads.clear();check(!store.tai(net,null),"unchanged content does not trigger a reload");check(net.reads.isEmpty(),"no unchanged file downloaded");store.apDung();
  net.version=3;net.add("file030.txt","changed-one");net.reads.clear();store.tai(net,null);check(net.reads.equals(Collections.singletonList("file030.txt")),"only changed file downloads");store.apDung();
  String removed=KhoNoiDung.sha(new ByteArrayInputStream(net.files.get("file005.txt")));net.files.remove("file005.txt");net.version=4;net.reads.clear();store.tai(net,null);store.apDung();check(net.reads.isEmpty(),"delete does not redownload other files");check(!new File(cache,"blobs/"+removed).exists(),"obsolete blob removed");try{store.mo("file005.txt");throw new AssertionError("deleted file served");}catch(FileNotFoundException expected){}
  net.version=5;net.add("file010.txt","valid-future-bytes");net.bad="file010.txt";try{store.tai(net,null);throw new AssertionError("hash must reject");}catch(IOException expected){}check(read(store,"file010.txt").equals("content-10"),"bad download never replaces active data");
  net.bad=null;net.reads.clear();store.tai(net,null);check(net.reads.equals(Collections.singletonList("file010.txt")),"retry only bad file");
  store=new KhoNoiDung(cache,base);check(read(store,"file010.txt").equals("valid-future-bytes"),"ready version applies after process restart");
  check(new String(Files.readAllBytes(save.toPath()),"UTF-8").equals("player-save"),"player save untouched");check(!KhoNoiDung.pathOK("../app1.json"),"path traversal rejected");
  System.out.println("PASS Android content: 26/100 exit -> file 27; no-op; one change; deletion; hash failure; restart; save isolation");
 }
}
