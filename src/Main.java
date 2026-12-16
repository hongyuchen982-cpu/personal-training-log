package personal.shanjian.log;

import android.app.*;
import android.content.*;
import android.content.res.*;
import android.graphics.*;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.*;
import android.provider.MediaStore;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;
import org.json.*;

public final class Main extends Activity {
    private static final String BASE="https://daybook.invalid/";
    private static final int CAPTURE=41, ALBUM=42, BACKUP=43, RESTORE=44;
    private static final ExecutorService worker=Executors.newSingleThreadExecutor();
    private WebView web;
    private Journal journal;
    private boolean busy,webReady;
    private String pendingPhoto;

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        journal=new Journal(this);
        web=new WebView(this);
        web.setBackgroundColor(Color.rgb(244,246,251));
        Window win=getWindow();
        win.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        win.setStatusBarColor(Color.rgb(244,246,251));
        win.setNavigationBarColor(Color.WHITE);
        win.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        android.widget.FrameLayout frame=new android.widget.FrameLayout(this);
        frame.setBackgroundColor(Color.rgb(244,246,251));
        frame.addView(web,new android.widget.FrameLayout.LayoutParams(-1,-1));
        if(Build.VERSION.SDK_INT>=30){
            win.setDecorFitsSystemWindows(false);
            frame.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets edges=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(edges.left,edges.top,edges.right,edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(frame);
        WebSettings settings=web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setBlockNetworkLoads(true);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onJsAlert(WebView view,String url,String msg,JsResult result){
                new AlertDialog.Builder(Main.this,android.R.style.Theme_Material_Light_Dialog_Alert)
                    .setTitle("个人训练记录").setMessage(msg).setPositiveButton("知道了",(d,w)->result.confirm())
                    .setOnCancelListener(d->result.cancel()).show();
                return true;
            }
            @Override public boolean onJsConfirm(WebView view,String url,String msg,JsResult result){
                new AlertDialog.Builder(Main.this,android.R.style.Theme_Material_Light_Dialog_Alert)
                    .setTitle("恢复本机记录").setMessage(msg).setPositiveButton("确认恢复",(d,w)->result.confirm())
                    .setNegativeButton("取消",(d,w)->result.cancel()).setOnCancelListener(d->result.cancel()).show();
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
            public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r){
                String url=r.getUrl().toString();
                try{
                    if(url.startsWith(BASE)){
                        String path=url.substring(BASE.length());
                        if(path.matches("media/[a-f0-9-]{36}\\.jpg"))
                            return new WebResourceResponse("image/jpeg",null,journal.picture(path.substring(6)));
                        if(path.matches("(assets/)?[\\w-]+\\.(html|js|css|jpg|svg|json)")){
                            String mime=path.endsWith(".js")?"application/javascript":path.endsWith(".css")?"text/css":path.endsWith(".jpg")?"image/jpeg":path.endsWith(".svg")?"image/svg+xml":path.endsWith(".json")?"application/json":"text/html";
                            return new WebResourceResponse(mime,"UTF-8",getAssets().open(path));
                        }
                    }
                }catch(IOException ignored){}
                return new WebResourceResponse("text/plain","UTF-8",404,"Not found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
            }
            public void onPageFinished(WebView w,String url){
                webReady=true;
                if(pendingPhoto!=null){pictureReady(pendingPhoto);pendingPhoto=null;}
            }
        });
        web.addJavascriptInterface(new Bridge(),"Daybook");
        web.loadUrl(BASE+"index.html");
    }
    void js(String script){
        runOnUiThread(()->{if(!isFinishing()&&!isDestroyed()&&web!=null)web.evaluateJavascript(script,null);});
    }
    void message(String msg){
        runOnUiThread(()->{if(!isFinishing()&&!isDestroyed())android.widget.Toast.makeText(this,msg,android.widget.Toast.LENGTH_LONG).show();});
    }
    void pictureReady(String id){
        runOnUiThread(()->{if(webReady)js("window.onPicture("+JSONObject.quote(id)+");persist()");else pendingPhoto=id;});
    }
    void request(int action){
        if(busy){message("请等待上次操作完成");return;}
        try{
            Intent i;
            switch(action){
                case CAPTURE:
                    PhotoProvider.file(this).delete();
                    i=new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                    i.putExtra(MediaStore.EXTRA_OUTPUT,PhotoProvider.URI);
                    i.setClipData(ClipData.newRawUri("capture",PhotoProvider.URI));
                    i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    break;
                case ALBUM:
                    i=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
                    break;
                case BACKUP:
                    i=new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/zip").addCategory(Intent.CATEGORY_OPENABLE);
                    i.putExtra(Intent.EXTRA_TITLE,"Daybook-"+new java.text.SimpleDateFormat("yyyyMMdd-HHmmss",Locale.US).format(new Date())+".zip");
                    break;
                default:
                    i=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE);
            }
            startActivityForResult(i,action);
        }catch(Exception e){message("当前系统未提供此操作，请尝试其他方式");}
    }
    final class Bridge {
        @JavascriptInterface public String version(){return "0.10.1";}
        @JavascriptInterface public String load(){return journal.load();}
        @JavascriptInterface public boolean save(String data){return journal.save(data);}
        @JavascriptInterface public void prunePhotos(){journal.prunePhotos();}
        @JavascriptInterface public void photo(boolean camera){runOnUiThread(()->request(camera?CAPTURE:ALBUM));}
        @JavascriptInterface public void exportFile(){runOnUiThread(()->request(BACKUP));}
        @JavascriptInterface public void importFile(){runOnUiThread(()->request(RESTORE));}
        @JavascriptInterface public String preview(){return journal.preview();}
        @JavascriptInterface public boolean restore(){return journal.restore();}
        @JavascriptInterface public void cancelRestore(){journal.cancel();}
        @JavascriptInterface public void external(String url){
            Uri uri=Uri.parse(url);
            if(!"https".equals(uri.getScheme())||!Arrays.asList("www.menshealth.com","www.mensfitness.com","fitnessvolt.com","barbend.com","www.muscleandfitness.com","www.muscleandstrength.com","musclewiki.com","www.youtube.com","exrx.net","www.acefitness.org","www.bodybuilding.com").contains(uri.getHost()))return;
            runOnUiThread(()->{
                try{startActivity(new Intent(Intent.ACTION_VIEW,uri));}
                catch(ActivityNotFoundException e){message("没有可用浏览器");}
            });
        }
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(result!=RESULT_OK){if(request==CAPTURE)PhotoProvider.file(this).delete();return;}
        Uri uri=request==CAPTURE?PhotoProvider.URI:data==null?null:data.getData();
        if(uri==null||!"content".equals(uri.getScheme())){message("没有选择文件");return;}
        busy=true;
        worker.execute(()->{
            try{
                if(request==BACKUP){journal.exportTo(uri);message("已导出备份");}
                else if(request==RESTORE){journal.stage(uri);js("window.reviewBackup()");}
                else pictureReady(readPhoto(uri));
            }catch(Exception|OutOfMemoryError e){message(request==CAPTURE||request==ALBUM?"图片无法读取，请尝试另一张":request==BACKUP?"备份未完成，请检查可用空间":"无法读取或校验备份，本机记录未变");}
            finally{if(request==CAPTURE)PhotoProvider.file(this).delete();runOnUiThread(()->busy=false);}
        });
    }
    String readPhoto(Uri uri)throws Exception{
        ContentResolver cr=getContentResolver();
        BitmapFactory.Options opts=new BitmapFactory.Options();
        opts.inJustDecodeBounds=true;
        try(InputStream in=cr.openInputStream(uri)){BitmapFactory.decodeStream(in,null,opts);}
        int side=Math.max(opts.outWidth,opts.outHeight);
        if(side<=0)throw new IOException();
        int orientation=1;
        try(InputStream in=cr.openInputStream(uri)){orientation=new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION,1);}catch(IOException ignored){}
        opts.inJustDecodeBounds=false;
        opts.inSampleSize=1;
        while(side/opts.inSampleSize>2200)opts.inSampleSize*=2;
        Bitmap raw;
        try(InputStream in=cr.openInputStream(uri)){raw=BitmapFactory.decodeStream(in,null,opts);}
        if(raw==null)throw new IOException();
        float k=Math.min(1f,1280f/Math.max(raw.getWidth(),raw.getHeight()));
        Matrix m=new Matrix();m.setScale(k,k);
        switch(orientation){
            case 2:m.postScale(-1,1);break;
            case 3:m.postRotate(180);break;
            case 4:m.postScale(1,-1);break;
            case 5:m.postRotate(90);m.postScale(-1,1);break;
            case 6:m.postRotate(90);break;
            case 7:m.postRotate(-90);m.postScale(-1,1);break;
            case 8:m.postRotate(-90);break;
        }
        Bitmap img=Bitmap.createBitmap(raw,0,0,raw.getWidth(),raw.getHeight(),m,true);
        if(raw!=img)raw.recycle();
        try{return journal.storePhoto(img);}finally{img.recycle();}
    }
    @SuppressWarnings("deprecation") @Override public void onBackPressed(){
        web.evaluateJavascript("window.daybookBack && daybookBack()",r->{if(!"true".equals(r))moveTaskToBack(true);});
    }
    @Override protected void onDestroy(){
        web.removeJavascriptInterface("Daybook");
        web.destroy();web=null;super.onDestroy();
    }
}
