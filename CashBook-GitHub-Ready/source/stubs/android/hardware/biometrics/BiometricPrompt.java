package android.hardware.biometrics;
import android.content.*; import android.os.CancellationSignal; import java.util.concurrent.Executor;
public class BiometricPrompt {
 public static class Builder { public Builder(Context c){} public Builder setTitle(CharSequence t){return this;}
  public Builder setNegativeButton(CharSequence t,Executor e,DialogInterface.OnClickListener l){return this;} public BiometricPrompt build(){return null;} }
 public static class AuthenticationResult {}
 public abstract static class AuthenticationCallback { public void onAuthenticationSucceeded(AuthenticationResult r){} }
 public void authenticate(CancellationSignal s,Executor e,AuthenticationCallback c){}
}
