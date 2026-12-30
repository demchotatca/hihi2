package com.demchotatca.khoahoc;
import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.util.AtomicFile;
import android.webkit.*;
import android.widget.Toast;
import org.json.*;
import java.io.*;
import java.util.*;

/** Entire runtime and images are packaged locally. Player data: exactly three JSON files. */
public class ManHinh extends Activity {
 private static final String ORIGIN="https://offline.khoahoc.invalid/";
 private WebView web;private int transferApp;private boolean exporting;
 private KhoNoiDung content;private boolean updateChecked;private volatile boolean updating,destroyed;
 private volatile int updateDone,updateTotal;
 private final Map<String,String> mime=new HashMap<String,String>();
 @Override public void onCreate(Bundle b){super.onCreate(b);
  String[] types={"html","text/html","js","text/javascript","css","text/css","json","application/json","txt","text/plain","md","text/plain","png","image/png","jpg","image/jpeg","jpeg","image/jpeg","webp","image/webp","gif","image/gif","svg","image/svg+xml","woff2","font/woff2","woff","font/woff","ttf","font/ttf","ico","image/x-icon"};
  for(int i=0;i<types.length;i+=2)mime.put(types[i],types[i+1]);
  for(int n=1;n<=3;n++)if(!saveFile(n).exists())write(n,empty(n));
  try{content=new KhoNoiDung(new File(getFilesDir(),"content"),new KhoNoiDung.Nguon(){public InputStream mo(String p)throws IOException{return getAssets().open("web/"+p);}});}catch(IOException e){notice("Đang dùng nội dung có sẵn trong APK");}
  web=new WebView(this);web.setBackgroundColor(0xff101727);setContentView(web);
  WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setSupportMultipleWindows(false);s.setMediaPlaybackRequiresUserGesture(true);
  web.addJavascriptInterface(new Saves(),"OfflineData");web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){
   @Override public void onPageFinished(WebView v,String url){if((ORIGIN+"index.html").equals(url)&&!updateChecked){updateChecked=true;startUpdate();}}
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){Uri u=r.getUrl();if(!ORIGIN.startsWith(u.getScheme()+"://"+u.getHost()+"/"))return response(403,"Offline");
    String p=u.getPath();if(p==null||p.equals("/"))p="/index.html";if(p.contains("..")||p.contains("\\"))return response(403,"Invalid path");
    String ext=p.substring(p.lastIndexOf('.')+1).toLowerCase(Locale.ROOT),type=mime.get(ext);if(type==null)type="application/octet-stream";
    try{Map<String,String> h=new HashMap<String,String>();h.put("Cache-Control","no-store");return new WebResourceResponse(type,type.startsWith("text/")||ext.equals("json")?"utf-8":null,200,"OK",h,content!=null?content.mo(p.substring(1)):getAssets().open("web"+p));}catch(IOException e){return response(404,"Missing local file");}}
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){String u=r.getUrl().toString();if(u.startsWith(ORIGIN))return false;if(r.isForMainFrame()&&(u.startsWith("https://")||u.startsWith("http://"))){try{startActivity(new Intent(Intent.ACTION_VIEW,r.getUrl()));}catch(RuntimeException e){notice("Không mở được liên kết");}}return true;}
  });web.loadUrl(ORIGIN+"index.html");
 }
 private WebResourceResponse response(int code,String text){return new WebResourceResponse("text/plain","utf-8",code,text,new HashMap<String,String>(),new ByteArrayInputStream(new byte[0]));}
 private File saveFile(int n){return new File(getFilesDir(),"app"+n+".json");}
 private boolean validApp(int n){return n>=1&&n<=3;}
 private String empty(int n){return "{\"version\":1,\"app\":"+n+",\"storage\":{}}";}
 private boolean valid(int n,String text){if(!validApp(n)||text.length()>16*1024*1024)return false;try{JSONObject v=new JSONObject(text);if(v.getInt("version")!=1||v.getInt("app")!=n)return false;JSONObject st=v.getJSONObject("storage");Iterator<String> keys=st.keys();while(keys.hasNext())if(!(st.get(keys.next()) instanceof String))return false;return true;}catch(JSONException e){return false;}}
 private synchronized String read(int n){if(!validApp(n))return "";try{InputStream in=new AtomicFile(saveFile(n)).openRead();try{return readText(in);}finally{in.close();}}catch(IOException e){return empty(n);}}
 private String readText(InputStream in)throws IOException{ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buf=new byte[8192];int count;while((count=in.read(buf))!=-1){if(out.size()+count>16*1024*1024)throw new IOException("File quá lớn");out.write(buf,0,count);}return out.toString("UTF-8");}
 private synchronized boolean write(int n,String text){if(!valid(n,text))return false;AtomicFile a=new AtomicFile(saveFile(n));FileOutputStream out=null;try{out=a.startWrite();out.write(text.getBytes("UTF-8"));a.finishWrite(out);return true;}catch(IOException e){if(out!=null)a.failWrite(out);return false;}}
 public class Saves {
  @JavascriptInterface public void updateContent(){startUpdate();}
  @JavascriptInterface public void applyContent(){try{if(content!=null&&content.apDung())runOnUiThread(new Runnable(){public void run(){if(!destroyed){web.clearCache(true);web.reload();}}});}catch(IOException e){updateNotice("error","Chưa áp dụng được bản mới; vẫn giữ bản cũ");}}
  @JavascriptInterface public String readSave(int n){return read(n);}
  @JavascriptInterface public boolean writeSave(int n,String text){return write(n,text);}
  @JavascriptInterface public void exportSave(final int n){if(validApp(n))runOnUiThread(new Runnable(){public void run(){transfer(n,true);}});}
  @JavascriptInterface public void importSave(final int n){if(validApp(n))runOnUiThread(new Runnable(){public void run(){new AlertDialog.Builder(ManHinh.this).setTitle("Nhập dữ liệu App "+n).setMessage("Bản được chọn sẽ thay dữ liệu hiện tại của app này.").setNegativeButton("Hủy",null).setPositiveButton("Chọn file",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int w){transfer(n,false);}}).show();}});}
 }
 private void transfer(int n,boolean exp){transferApp=n;exporting=exp;Intent i=new Intent(exp?Intent.ACTION_CREATE_DOCUMENT:Intent.ACTION_OPEN_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("application/json");if(exp)i.putExtra(Intent.EXTRA_TITLE,"app"+n+".json");try{startActivityForResult(i,41);}catch(RuntimeException e){notice("Không mở được trình chọn file");}}
 @Override protected void onActivityResult(int req,int result,Intent data){super.onActivityResult(req,result,data);if(req!=41||result!=RESULT_OK||data==null||data.getData()==null)return;try{if(exporting){OutputStream out=getContentResolver().openOutputStream(data.getData());if(out==null)throw new IOException();try{out.write(read(transferApp).getBytes("UTF-8"));}finally{out.close();}notice("Đã xuất app"+transferApp+".json");}else{InputStream in=getContentResolver().openInputStream(data.getData());if(in==null)throw new IOException();String text;try{text=readText(in);}finally{in.close();}if(!write(transferApp,text)){notice("File không đúng dữ liệu App "+transferApp);return;}web.reload();notice("Đã nhập dữ liệu App "+transferApp);}}catch(IOException e){notice("Không đọc/ghi được file");}}
 private synchronized void startUpdate(){if(content==null){updateNotice("error","Chưa mở được bộ cập nhật");return;}if(updating){updateNotice("progress","");return;}updating=true;
  new Thread(new Runnable(){public void run(){try{final KhoNoiDung.Nguon net=KhoNoiDung.mang("https://raw.githubusercontent.com/demchotatca/hihi2/main");boolean changed=content.tai(new KhoNoiDung.Nguon(){public InputStream mo(String p)throws IOException{if(destroyed)throw new IOException("Đã đóng ứng dụng");return net.mo(p);}},new KhoNoiDung.TienDo(){public void bao(int done,int total){updateDone=done;updateTotal=total;updateNotice("progress","");}});updateNotice(changed?"ready":"current","");}
   catch(IOException e){try{KhoNoiDung.TrangThai st=content.trangThai();updateDone=st.done;updateTotal=st.total;}catch(IOException ignored){}updateNotice("error","Chưa kiểm tra/tải xong. File đã tải vẫn được giữ.");}
   finally{updating=false;}}},"content-update").start();
 }
 private void updateNotice(String phase,String message){final JSONObject j=new JSONObject();try{j.put("phase",phase);j.put("done",updateDone);j.put("total",updateTotal);j.put("message",message);}catch(JSONException e){return;}runOnUiThread(new Runnable(){public void run(){if(!destroyed&&web!=null)web.evaluateJavascript("if(window.__nativeUpdate)window.__nativeUpdate("+j.toString()+")",null);}});}
 private void notice(String t){Toast.makeText(this,t,Toast.LENGTH_LONG).show();}
 @Override public void onBackPressed(){web.evaluateJavascript("window.__suiteHome&&window.__suiteHome()",new ValueCallback<String>(){public void onReceiveValue(String value){if(!"true".equals(value))new AlertDialog.Builder(ManHinh.this).setMessage("Đóng ứng dụng?").setNegativeButton("Ở lại",null).setPositiveButton("Đóng",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int w){finish();}}).show();}});}

 @Override protected void onPause(){web.evaluateJavascript("try{document.getElementById('app-frame').contentWindow.__sqCheckpoint?.();document.getElementById('app-frame').contentWindow.__suiteFlush?.()}catch(e){}",null);super.onPause();}
 @Override protected void onDestroy(){destroyed=true;web.destroy();super.onDestroy();}
}
