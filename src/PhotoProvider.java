package personal.shanjian.log;
import android.content.*;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

public class PhotoProvider extends ContentProvider {
    static final Uri URI=Uri.parse("content://personal.shanjian.log.camera/capture.jpg");
    static File file(Context c){return new File(c.getCacheDir(),"capture.jpg");}
    public boolean onCreate(){return true;}
    public String getType(Uri u){return "image/jpeg";}
    public ParcelFileDescriptor openFile(Uri u,String mode)throws FileNotFoundException{
        if(!URI.equals(u))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(getContext()),ParcelFileDescriptor.parseMode(mode));
    }
    public Cursor query(Uri u,String[] fields,String selection,String[] args,String order){
        if(fields==null)fields=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor c=new MatrixCursor(fields);
        MatrixCursor.RowBuilder row=c.newRow();
        for(String f:fields)row.add(OpenableColumns.DISPLAY_NAME.equals(f)?"capture.jpg":OpenableColumns.SIZE.equals(f)?file(getContext()).length():null);
        return c;
    }
    public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    public int delete(Uri u,String where,String[] args){return 0;}
    public int update(Uri u,ContentValues v,String where,String[] args){return 0;}
}
