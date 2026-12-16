package personal.shanjian.log;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.util.AtomicFile;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import java.util.zip.*;
import org.json.*;

final class Journal {
    private static final int LIMIT=32*1024*1024;
    private static final String ID="[a-f0-9-]{36}";
    private final Context ctx;
    private final File media;
    private final AtomicFile state;
    private File stage;
    private String candidate;
    private String before;
    Journal(Context c){
        ctx=c.getApplicationContext();
        media=new File(c.getFilesDir(),"images");
        media.mkdirs();
        state=new AtomicFile(new File(c.getFilesDir(),"journal.json"));
    }
    synchronized String load(){
        try{return new String(state.readFully(),StandardCharsets.UTF_8);}
        catch(FileNotFoundException e){return state.getBaseFile().exists()?"!unreadable":"";}
        catch(IOException e){return "!unreadable";}
    }
    synchronized boolean save(String data){
        FileOutputStream out=null;
        try{
            byte[] raw=data.getBytes(StandardCharsets.UTF_8);
            if(raw.length>LIMIT||!data.startsWith("{"))return false;
            out=state.startWrite();
            out.write(raw);
            state.finishWrite(out);
            return true;
        }catch(Exception e){if(out!=null)state.failWrite(out);return false;}
    }
    // Called after a confirmed edit. A backup includes only live references.
    synchronized void prunePhotos(){
        try {
            Set<String> live=refs(load());
            File[] files=media.listFiles();
            if(files!=null)for(File f:files){
                if(f.getName().matches(ID+"\\.jpg")&&!live.contains(f.getName()))f.delete();
            }
        }catch(Exception ignored){ /* Preserve all files if the journal cannot be read. */ }
    }
    InputStream picture(String name)throws IOException{return new FileInputStream(new File(media,name));}
    String storePhoto(Bitmap img)throws IOException{
        String id=UUID.randomUUID().toString();
        File file=new File(media,id+".jpg");
        try(FileOutputStream out=new FileOutputStream(file)){
            if(!img.compress(Bitmap.CompressFormat.JPEG,82,out))throw new IOException();
            out.getFD().sync();
        }
        return id;
    }
    private static Set<String> refs(String json)throws Exception{
        JSONObject obj=new JSONObject(json);
        if(obj.getInt("version")!=1)throw new IOException();
        Set<String> list=new HashSet<>();
        JSONArray meals=obj.getJSONArray("meals");
        JSONObject draft=obj.optJSONObject("mealDraft");
        if(draft!=null)meals.put(draft);
          JSONObject drafts=obj.optJSONObject("mealDrafts");
          if(drafts!=null)for(Iterator<String> it=drafts.keys();it.hasNext();)meals.put(drafts.getJSONObject(it.next()));
        for(int i=0;i<meals.length();i++){
            JSONObject m=meals.getJSONObject(i);
            if(!m.isNull("photo")){
                String ref=m.getString("photo");
                if(!ref.matches(ID))throw new IOException();
                list.add(ref+".jpg");
            }
        }
        return list;
    }
    private static String copy(InputStream in,OutputStream out,int limit)throws Exception{
        byte[] buffer=new byte[32768];
        MessageDigest sha=MessageDigest.getInstance("SHA-256");
        for(int n;(n=in.read(buffer))!=-1;){
            limit-=n;if(limit<0)throw new IOException();
            sha.update(buffer,0,n);out.write(buffer,0,n);
        }
        return android.util.Base64.encodeToString(sha.digest(),android.util.Base64.NO_WRAP);
    }
    void exportTo(Uri uri)throws Exception{
        String data=load();
        Set<String> files=refs(data);
        JSONObject hashes=new JSONObject();
        OutputStream stream=ctx.getContentResolver().openOutputStream(uri,"wt");
        if(stream==null)throw new IOException();
        try(ZipOutputStream zip=new ZipOutputStream(new BufferedOutputStream(stream))){
            zip.putNextEntry(new ZipEntry("journal.json"));
            hashes.put("journal.json",copy(new ByteArrayInputStream(data.getBytes(StandardCharsets.UTF_8)),zip,LIMIT));
            zip.closeEntry();
            for(String file:files){
                zip.putNextEntry(new ZipEntry(file));
                try(InputStream in=picture(file)){hashes.put(file,copy(in,zip,8*1024*1024));}
                zip.closeEntry();
            }
            zip.putNextEntry(new ZipEntry("checksums.json"));
            zip.write(hashes.toString().getBytes(StandardCharsets.UTF_8));
            zip.closeEntry();
        }
    }
    synchronized void cancel(){
        if(stage!=null){
            File[] files=stage.listFiles();
            if(files!=null)for(File f:files)f.delete();
            stage.delete();
        }
        candidate=null;stage=null;before=null;
    }
    void stage(Uri uri)throws Exception{
        cancel();
        File dir=new File(ctx.getCacheDir(),"import-"+UUID.randomUUID());
        if(!dir.mkdir())throw new IOException();
        boolean ok=false;
        try{
            Map<String,String> hashes=new HashMap<>();
            JSONObject manifest=null;
            String value=null;
            long total=0;
            try(ZipInputStream zip=new ZipInputStream(new BufferedInputStream(ctx.getContentResolver().openInputStream(uri)))){
                for(ZipEntry e;(e=zip.getNextEntry())!=null;){
                    String name=e.getName();
                    if(hashes.containsKey(name)||hashes.size()>30000||manifest!=null)throw new IOException();
                    if(name.equals("journal.json")||name.equals("checksums.json")){
                        ByteArrayOutputStream buf=new ByteArrayOutputStream();
                        String hash=copy(zip,buf,LIMIT);
                        if(name.equals("journal.json")){value=buf.toString("UTF-8");hashes.put(name,hash);}
                        else manifest=new JSONObject(buf.toString("UTF-8"));
                    }else{
                        if(!name.matches(ID+"\\.jpg")||dir.getUsableSpace()<64*1024*1024)throw new IOException();
                        File file=new File(dir,name);
                        try(OutputStream out=new FileOutputStream(file)){hashes.put(name,copy(zip,out,8*1024*1024));}
                        total+=file.length();
                        if(total>4L*1024*1024*1024)throw new IOException();
                        BitmapFactory.Options opts=new BitmapFactory.Options();opts.inJustDecodeBounds=true;
                        BitmapFactory.decodeFile(file.getPath(),opts);
                        if(!"image/jpeg".equals(opts.outMimeType)||opts.outWidth<1||Math.max(opts.outWidth,opts.outHeight)>1280)throw new IOException();
                    }
                    zip.closeEntry();
                }
            }
            if(value==null||manifest==null||manifest.length()!=hashes.size())throw new IOException();
            for(String k:hashes.keySet())if(!hashes.get(k).equals(manifest.getString(k)))throw new IOException();
            Set<String> expected=refs(value);expected.add("journal.json");
            if(!expected.equals(hashes.keySet()))throw new IOException();
            synchronized(this){stage=dir;candidate=value;before=load();}
            ok=true;
        }finally{
            if(!ok){File[] files=dir.listFiles();if(files!=null)for(File f:files)f.delete();dir.delete();}
        }
    }
    synchronized String preview(){return candidate;}
    synchronized boolean restore(){
        if(candidate==null||!load().equals(before))return false;
        try{
            for(String file:refs(candidate)){
                File temp=new File(stage,file),dest=new File(media,file);
                if(dest.exists()){
                    try(InputStream a=new FileInputStream(temp);InputStream b=new FileInputStream(dest)){
                        if(!copy(a,new ByteArrayOutputStream(),8388608).equals(copy(b,new ByteArrayOutputStream(),8388608)))return false;
                    }
                }else if(!temp.renameTo(dest))return false;
            }
            return save(candidate);
        }catch(Exception e){return false;}
        finally{cancel();}
    }
}
