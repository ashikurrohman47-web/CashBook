package com.ashikur.amarkhata;
import android.app.Activity; import android.content.DialogInterface; import android.hardware.biometrics.BiometricPrompt; import android.os.*; import java.util.concurrent.Executor;
class Bio {
 static void ask(Activity a, final Runnable ok){
  final Handler h=new Handler(Looper.getMainLooper());
  Executor ex=new Executor(){public void execute(Runnable r){h.post(r);}};
  new BiometricPrompt.Builder(a).setTitle("ক্যাশবুক আনলক").setNegativeButton("পিন দিন",ex,new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int w){}}).build()
   .authenticate(new CancellationSignal(),ex,new BiometricPrompt.AuthenticationCallback(){public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r){ok.run();}});
 }
}
