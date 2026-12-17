package com.ashikur.amarkhata;
import android.content.*; import android.database.*; import android.net.Uri; import android.os.ParcelFileDescriptor; import java.io.*;
public class Files extends ContentProvider {
 File f(Uri u){return new File(getContext().getCacheDir(),"backup.json".equals(u.getLastPathSegment())?"backup.json":"report.pdf");}
 public boolean onCreate(){return true;}
 public String getType(Uri u){return f(u).getName().endsWith(".json")?"application/json":"application/pdf";}
 public ParcelFileDescriptor openFile(Uri u,String m) throws FileNotFoundException{return ParcelFileDescriptor.open(f(u),ParcelFileDescriptor.MODE_READ_ONLY);}
 public Cursor query(Uri u,String[] p,String s,String[] a,String o){MatrixCursor c=new MatrixCursor(new String[]{"_display_name","_size"});c.addRow(new Object[]{f(u).getName().endsWith(".json")?"cashbook-backup.json":"cashbook-report.pdf",f(u).length()});return c;}
 public Uri insert(Uri u,ContentValues v){return null;}
 public int delete(Uri u,String s,String[] a){return 0;}
 public int update(Uri u,ContentValues v,String s,String[] a){return 0;}
}
