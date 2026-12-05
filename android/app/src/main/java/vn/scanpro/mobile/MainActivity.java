package vn.scanpro.mobile;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.*;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.*;
import android.widget.Toast;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.io.*;
import java.util.ArrayList;
import java.util.Arrays;

public final class MainActivity extends Activity {
    private static final String HOST="appassets.androidplatform.net";
    private static final String ROOT="https://"+HOST+"/assets/";
    private static final int PICK=101, SAVE=102, CAMERA=103;
    private WebView web;
    private NativeChat nativeChat;
    private ValueCallback<Uri[]> picker;
    private PermissionRequest pendingCamera;
    private volatile File pendingFile;
    private String pendingName, pendingMime;
    private final ExportBridge bridge=new ExportBridge();
    private boolean trusted(Uri u){return u!=null && "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && (u.getPort()==-1||u.getPort()==443) && u.getPath()!=null && u.getPath().startsWith("/assets/");}
    private WebResourceResponse asset(String path){
        if(path.isEmpty())path="index.html";
        if(path.contains("..")||path.startsWith("/"))return missing();
        String mime="application/octet-stream";
        if(path.endsWith(".js")||path.endsWith(".mjs"))mime="application/javascript";
        else if(path.endsWith(".html"))mime="text/html";
        else if(path.endsWith(".css"))mime="text/css";
        else if(path.endsWith(".wasm"))mime="application/wasm";
        else if(path.endsWith(".png"))mime="image/png";
        else if(path.endsWith(".json")||path.endsWith(".webmanifest"))mime="application/json";
        else if(path.endsWith(".txt")||path.endsWith(".md"))mime="text/plain";
        try{return new WebResourceResponse(mime,mime.startsWith("text/")||mime.equals("application/javascript")||mime.equals("application/json")?"UTF-8":null, getAssets().open(path));}
        catch(IOException e){return missing();}
    }
    private WebResourceResponse missing(){return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",java.util.Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
    private void toast(String s){runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_LONG).show());}
    private void external(Uri u){if(u==null||!"https".equals(u.getScheme())){toast("Liên kết không được hỗ trợ trong APK.");return;}try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(ActivityNotFoundException e){toast("Không tìm thấy trình duyệt.");}}
    @Override public void onCreate(Bundle state){super.onCreate(state);
        web=new WebView(this);setContentView(web);
        WebView.setWebContentsDebuggingEnabled(false);
        WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);settings.setAllowFileAccess(false);settings.setAllowContentAccess(true);settings.setAllowFileAccessFromFileURLs(false);settings.setAllowUniversalAccessFromFileURLs(false);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);settings.setMediaPlaybackRequiresUserGesture(true);settings.setSupportMultipleWindows(false);settings.setJavaScriptCanOpenWindowsAutomatically(false);
        WebViewAssetLoader loader=new WebViewAssetLoader.Builder().addPathHandler("/assets/", path->asset(path)).build();
        ServiceWorkerController.getInstance().getServiceWorkerWebSettings().setAllowFileAccess(false);
        ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient(){@Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest r){return loader.shouldInterceptRequest(r.getUrl());}});
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){return loader.shouldInterceptRequest(r.getUrl());}
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){Uri u=r.getUrl();if(trusted(u))return false;if(r.isForMainFrame())external(u);return true;}
        });
        web.addJavascriptInterface(bridge,"ScanProAndroid");
        if(WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)){
            nativeChat=new NativeChat(this);
            WebViewCompat.addWebMessageListener(web,"ScanProChat",java.util.Collections.singleton("https://"+HOST),
                (view,msg,origin,mainFrame,reply)->{if(mainFrame&&origin!=null&&"https".equals(origin.getScheme())&&HOST.equals(origin.getHost())&&nativeChat!=null)nativeChat.request(msg.getData(),reply);});
        }
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){
                if(picker!=null)picker.onReceiveValue(null);picker=cb;
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("*/*");
                ArrayList<String> types=new ArrayList<>();for(String a:p.getAcceptTypes()){for(String t:a.split(",")){t=t.trim();if(t.startsWith(".")){switch(t.toLowerCase()){case ".pdf":t="application/pdf";break;case ".zip":t="application/zip";break;case ".txt":t="text/plain";break;case ".jpg":case ".jpeg":t="image/jpeg";break;case ".png":t="image/png";break;default:t="";}}if(t.contains("/"))types.add(t);}}
                if(types.size()==1)i.setType(types.get(0));else if(!types.isEmpty())i.putExtra(Intent.EXTRA_MIME_TYPES,types.toArray(new String[0]));
                i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,p.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE);
                try{startActivityForResult(i,PICK);}catch(ActivityNotFoundException e){picker=null;cb.onReceiveValue(null);toast("Không mở được trình chọn file.");}return true;
            }
            @Override public void onPermissionRequest(PermissionRequest r){runOnUiThread(()->{Uri u=r.getOrigin();if(!"https".equals(u.getScheme())||!HOST.equals(u.getHost())||!Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)){r.deny();return;}if(checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED){r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});return;}if(pendingCamera!=null)pendingCamera.deny();pendingCamera=r;requestPermissions(new String[]{Manifest.permission.CAMERA},CAMERA);});}
            @Override public void onPermissionRequestCanceled(PermissionRequest r){if(pendingCamera==r)pendingCamera=null;}
            @Override public boolean onJsAlert(WebView v,String u,String m,JsResult r){new AlertDialog.Builder(MainActivity.this).setMessage(m).setPositiveButton("OK",(d,w)->r.confirm()).setOnCancelListener(d->r.cancel()).show();return true;}
            @Override public boolean onJsConfirm(WebView v,String u,String m,JsResult r){new AlertDialog.Builder(MainActivity.this).setMessage(m).setPositiveButton("Đồng ý",(d,w)->r.confirm()).setNegativeButton("Hủy",(d,w)->r.cancel()).setOnCancelListener(d->r.cancel()).show();return true;}
        });
        web.loadUrl(ROOT+"index.html");
    }
    @Override public void onRequestPermissionsResult(int code,String[] p,int[] g){super.onRequestPermissionsResult(code,p,g);if(code==CAMERA&&pendingCamera!=null){if(g.length>0&&g[0]==PackageManager.PERMISSION_GRANTED)pendingCamera.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});else pendingCamera.deny();pendingCamera=null;}}
    @Override protected void onActivityResult(int req,int result,Intent data){super.onActivityResult(req,result,data);
        if(req==PICK&&picker!=null){ArrayList<Uri> out=new ArrayList<>();if(result==RESULT_OK&&data!=null){if(data.getClipData()!=null){for(int j=0;j<data.getClipData().getItemCount();j++)out.add(data.getClipData().getItemAt(j).getUri());}else if(data.getData()!=null)out.add(data.getData());}picker.onReceiveValue(out.isEmpty()?null:out.toArray(new Uri[0]));picker=null;}
        if(req==SAVE){File f=pendingFile;pendingFile=null;if(f==null)return;if(result!=RESULT_OK||data==null||data.getData()==null){f.delete();toast("Đã hủy lưu file.");return;}Uri dest=data.getData();new Thread(()->{try(InputStream in=new FileInputStream(f);OutputStream out=getContentResolver().openOutputStream(dest,"w")){if(out==null)throw new IOException("Không mở được đích lưu");byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1)out.write(b,0,n);out.flush();toast("Đã lưu file.");}catch(Exception e){toast("Lỗi lưu file: "+e.getMessage());}finally{f.delete();}}).start();}
    }
    public final class ExportBridge {
        private File temp;private FileOutputStream stream;private long expected,written;private String name,mime;
        private final long MAX=300L*1024*1024;
        private synchronized void clear(){try{if(stream!=null)stream.close();}catch(IOException ignored){}stream=null;if(temp!=null)temp.delete();temp=null;}
        @JavascriptInterface public synchronized boolean begin(String n,String m,long size){if(stream!=null||pendingFile!=null||size<0||size>MAX)return false;clear();try{name=n.replaceAll("[\\\\/\\p{Cntrl}]","_");if(name.length()>180)name=name.substring(0,180);if(name.isEmpty())name="ScanPro";mime=m!=null&&m.matches("[a-zA-Z0-9.+-]+/[a-zA-Z0-9.+-]+")?m:"application/octet-stream";temp=File.createTempFile("scan-export-",".tmp",getCacheDir());stream=new FileOutputStream(temp);expected=size;written=0;return true;}catch(Exception e){clear();return false;}}
        @JavascriptInterface public synchronized boolean append(String chunk){if(stream==null||chunk==null||chunk.length()>400000)return false;try{byte[] b=Base64.decode(chunk,Base64.DEFAULT);if(written+b.length>expected)throw new IOException("Size mismatch");stream.write(b);written+=b.length;return true;}catch(Exception e){clear();return false;}}
        @JavascriptInterface public synchronized void abort(){clear();}
        @JavascriptInterface public synchronized boolean finish(){if(stream==null||written!=expected){clear();return false;}try{stream.close();stream=null;pendingFile=temp;temp=null;pendingName=name;pendingMime=mime;runOnUiThread(()->{Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType(pendingMime);i.putExtra(Intent.EXTRA_TITLE,pendingName);try{startActivityForResult(i,SAVE);}catch(Exception e){if(pendingFile!=null)pendingFile.delete();pendingFile=null;toast("Không mở được hộp thoại lưu file.");}});return true;}catch(IOException e){clear();return false;}}
        @JavascriptInterface public void openChatGPT(){runOnUiThread(()->external(Uri.parse("https://chatgpt.com/")));}
        @JavascriptInterface public void copy(String text){if(text==null||text.length()>1000000)return;runOnUiThread(()->((android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Scan Pro",text)));}
    }
    @Override public void onBackPressed(){new AlertDialog.Builder(this).setMessage("Thoát Scan Pro? Hãy lưu các chỉnh sửa đang thực hiện.").setNegativeButton("Tiếp tục",null).setPositiveButton("Thoát",(d,w)->finish()).show();}
    @Override protected void onDestroy(){if(nativeChat!=null)nativeChat.close();bridge.clear();if(pendingFile!=null)pendingFile.delete();if(picker!=null)picker.onReceiveValue(null);if(pendingCamera!=null)pendingCamera.deny();web.removeJavascriptInterface("ScanProAndroid");web.destroy();super.onDestroy();}
}
