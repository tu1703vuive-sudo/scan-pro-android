package vn.scanpro.mobile;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import androidx.webkit.JavaScriptReplyProxy;
import org.json.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.math.BigInteger;
import java.security.*;
import java.security.spec.RSAPublicKeySpec;
import java.util.*;
import java.util.concurrent.*;
import javax.crypto.*;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.SecretKey;

/** Native, origin-bound SIWC runtime. No credentials are returned to the WebView. */
final class NativeChat {
    private static final String ISS="https://auth.openai.com", API="https://api.openai.com/v1", TOKEN=ISS+"/api/accounts/oauth/token";
    private static final String SCOPE="openid profile email offline_access resource.invoke chatgpt.tokens.use.direct", KEY="scan-pro-siwc-v2";
    private static final int B64=Base64.URL_SAFE|Base64.NO_WRAP|Base64.NO_PADDING;
    private final Activity activity;
    private final ExecutorService executor=Executors.newSingleThreadExecutor();
    private final SharedPreferences prefs;
    private final SecureRandom rng=new SecureRandom();
    private final String host;
    private volatile ServerSocket listener;
    private volatile boolean closed=false;
    private volatile String message="Chưa kết nối ChatGPT";
    private volatile boolean pending=false;
    private JSONObject session=null;
    private String client="", subject="";
    private JSONArray models=new JSONArray();
    NativeChat(Activity activity){
        this.activity=activity; prefs=activity.getSharedPreferences("scan-pro-siwc",0);
        String h=prefs.getString("host",""); if(h.isEmpty()){h="urn:uuid:"+UUID.randomUUID();prefs.edit().putString("host",h).apply();} host=h;
        executor.execute(()->{try{restore();}catch(Exception e){message="Không đọc được phiên đã lưu. Hãy kết nối lại.";session=null;}});
    }
    private static IOException fail(String s){return new IOException(s);}
    private static JSONObject obj(Object... kv)throws JSONException{JSONObject o=new JSONObject();for(int i=0;i<kv.length;i+=2)o.put((String)kv[i],kv[i+1]);return o;}
    private static String b64(byte[] b){return Base64.encodeToString(b,B64);}
    private static byte[] unb64(String s){return Base64.decode(s,B64);}
    private String random(int n){byte[] b=new byte[n];rng.nextBytes(b);return b64(b);}
    private SecretKey key()throws Exception{
        KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
        if(!ks.containsAlias(KEY)){KeyGenerator g=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");g.init(new KeyGenParameterSpec.Builder(KEY,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT).setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());g.generateKey();}
        return (SecretKey)ks.getKey(KEY,null);
    }
    private void save()throws Exception{
        if(client.isEmpty())return;
        JSONObject record=obj("client",client,"subject",subject,"session",session==null?JSONObject.NULL:session);
        Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.ENCRYPT_MODE,key());c.updateAAD(client.getBytes(StandardCharsets.UTF_8));
        String encrypted=b64(c.getIV())+"."+b64(c.doFinal(record.toString().getBytes(StandardCharsets.UTF_8)));
        if(!prefs.edit().putString("record:"+client,encrypted).putString("active",client).commit())throw fail("Không lưu được phiên an toàn");
    }
    private void restore()throws Exception{
        client=prefs.getString("active","");if(client.isEmpty())return;String v=prefs.getString("record:"+client,"");if(v.isEmpty())return;
        String[] p=v.split("\\.",2);Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.DECRYPT_MODE,key(),new GCMParameterSpec(128,unb64(p[0])));c.updateAAD(client.getBytes(StandardCharsets.UTF_8));
        JSONObject r=new JSONObject(new String(c.doFinal(unb64(p[1])),StandardCharsets.UTF_8));if(!client.equals(r.optString("client")))throw fail("Phiên không hợp lệ");subject=r.optString("subject");session=r.optJSONObject("session");if(session!=null&&granted(session))message="Đã lưu phiên · kiểm tra quyền khi sử dụng";else session=null;
    }
    private boolean granted(JSONObject t){List<String> scopes=Arrays.asList(t.optString("scope").split("\\s+"));return scopes.contains("chatgpt.tokens.use.direct")&&scopes.contains("resource.invoke");}
    private JSONObject status()throws Exception{return obj("connected",session!=null&&granted(session),"registered",!client.isEmpty()&&!subject.isEmpty(),"account",session==null?"":session.optString("email","Tài khoản ChatGPT"),"message",message,"pending",pending);}
    void request(String raw,JavaScriptReplyProxy reply){
        if(closed)return;
        if(raw==null||raw.length()>33*1024*1024)return;
        executor.execute(()->{String id="";JSONObject envelope;try{JSONObject req=new JSONObject(raw);id=req.getString("id");if(!id.matches("[0-9a-zA-Z-]{1,80}"))return;String path=req.getString("path");JSONObject b=req.optJSONObject("body");if(b==null)b=new JSONObject();JSONObject result;
            switch(path){case "status":result=status();break;case "sign-in":result=start(b.optBoolean("fresh"));break;case "models":result=obj("models",catalog());break;case "ocr":result=obj("text",recognize(b));break;case "logout":result=logout();break;default:throw fail("Yêu cầu không hỗ trợ");}
            envelope=obj("id",id,"ok",true,"data",result);
        }catch(Exception e){try{envelope=obj("id",id,"ok",false,"error",e instanceof IOException?e.getMessage():"Không thể hoàn tất yêu cầu ChatGPT. Kiểm tra kết nối và thử lại.");}catch(Exception ignored){return;}}
        final String out=envelope.toString();activity.runOnUiThread(()->{if(!closed)try{reply.postMessage(out);}catch(Exception ignored){}});});
    }
    private JSONObject start(boolean fresh)throws Exception{
        if(session!=null)throw fail("Đăng xuất trước khi kết nối tài khoản khác.");if(pending&&listener==null)throw fail("Đang xác minh phiên đăng nhập.");stopListener();
        final String oldClient=fresh?"":client,oldSubject=fresh?"":subject;
        final String state=random(32),nonce=random(32),verifier=random(64);
        final ServerSocket server=new ServerSocket();server.bind(new InetSocketAddress(InetAddress.getByName("127.0.0.1"),0));server.setSoTimeout(1000);listener=server;
        final String redirect="http://127.0.0.1:"+server.getLocalPort()+"/auth/callback";
        Uri.Builder u=Uri.parse(ISS+"/api/accounts/authorize").buildUpon().appendQueryParameter("client_id",oldClient.isEmpty()?"dynamic_agent_client":oldClient).appendQueryParameter("ext_agent_host_id",host).appendQueryParameter("response_type","code").appendQueryParameter("redirect_uri",redirect).appendQueryParameter("scope",SCOPE).appendQueryParameter("resource",API).appendQueryParameter("state",state).appendQueryParameter("nonce",nonce).appendQueryParameter("code_challenge_method","S256").appendQueryParameter("code_challenge",b64(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII))));
        if(oldClient.isEmpty())u.appendQueryParameter("agent_name_hint","Scan Pro");
        pending=true;message="Đang chờ đăng nhập trên trình duyệt";
        new Thread(()->listen(server,state,nonce,verifier,redirect,oldClient,oldSubject),"scan-siwc-callback").start();
        final Uri auth=u.build();activity.runOnUiThread(()->{try{activity.startActivity(new Intent(Intent.ACTION_VIEW,auth).addCategory(Intent.CATEGORY_BROWSABLE));}catch(Exception e){stopListener();message="Không mở được trình duyệt.";pending=false;}});
        return obj("native",true);
    }
    private void stopListener(){ServerSocket s=listener;listener=null;if(s!=null)try{s.close();}catch(Exception ignored){}pending=false;}
    private static String line(InputStream in,int limit)throws IOException{ByteArrayOutputStream b=new ByteArrayOutputStream();int c;while((c=in.read())!=-1&&c!='\n'){if(b.size()>=limit)throw fail("Yêu cầu quá lớn");if(c!='\r')b.write(c);}if(c==-1&&b.size()==0)return null;return b.toString("UTF-8");}
    private static void browserReply(Socket socket,int code,String text)throws IOException{byte[] b=("<!doctype html><meta charset=utf-8><meta name=referrer content=no-referrer><title>Scan Pro</title><h2>Scan Pro</h2><p>"+text+"</p>").getBytes(StandardCharsets.UTF_8);OutputStream out=socket.getOutputStream();out.write(("HTTP/1.1 "+code+" "+(code==200?"OK":"Bad Request")+"\r\nContent-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nContent-Security-Policy: default-src 'none'\r\nConnection: close\r\nContent-Length: "+b.length+"\r\n\r\n").getBytes(StandardCharsets.US_ASCII));out.write(b);out.flush();}
    private void listen(ServerSocket server,String state,String nonce,String verifier,String redirect,String oldClient,String oldSubject){
        long until=System.currentTimeMillis()+600000;
        try{while(!closed&&listener==server&&System.currentTimeMillis()<until){try(Socket s=server.accept()){s.setSoTimeout(2500);InputStream request=new BufferedInputStream(s.getInputStream());String l=line(request,16384);if(l==null)continue;int headerBytes=0;String header;while((header=line(request,8192))!=null&&!header.isEmpty()){headerBytes+=header.length();if(headerBytes>32768)throw fail("Header quá lớn");}String[] p=l.split(" ",3);if(p.length!=3||!p[0].equals("GET")||!p[1].startsWith("/auth/callback?")){browserReply(s,400,"Callback không hợp lệ.");continue;}
            Uri q=Uri.parse("http://127.0.0.1"+p[1]);if(!state.equals(q.getQueryParameter("state"))||q.getQueryParameters("state").size()!=1){browserReply(s,400,"Phiên không hợp lệ.");continue;}
            final String code=q.getQueryParameter("code"),issued=q.getQueryParameter("client_id"),error=q.getQueryParameter("error");browserReply(s,200,"Đã nhận phản hồi. Quay lại ứng dụng Scan Pro để kiểm tra kết quả.");
            try{server.close();}catch(Exception ignored){} if(listener!=server)return;listener=null;
            executor.execute(()->{try{if(error!=null)throw fail("Bạn chưa cấp quyền ChatGPT.");String id=issued==null?oldClient:issued;if(id==null||!id.startsWith("oaiapp_")||(!oldClient.isEmpty()&&!oldClient.equals(id))||code==null||code.isEmpty())throw fail("Đăng ký ChatGPT chưa hoàn tất.");
                JSONObject t=json(TOKEN,null,form("grant_type","authorization_code","client_id",id,"code",code,"code_verifier",verifier,"redirect_uri",redirect,"resource",API),"application/x-www-form-urlencoded");
                JSONObject claims=verifyID(t.getString("id_token"),id,nonce);String sub=claims.getString("sub");if(!oldSubject.isEmpty()&&!oldSubject.equals(sub))throw fail("Tài khoản không khớp đăng ký trước.");if(!granted(t))throw fail("Chưa được cấp quyền sử dụng gói ChatGPT.");
                t.put("email",claims.optString("email","Tài khoản ChatGPT"));validateToken(t);client=id;subject=sub;session=t;models=new JSONArray();try{save();message="Đã cấp quyền dùng gói ChatGPT";}catch(Exception e){message="Đã cấp quyền · chưa lưu được phiên an toàn";}
            }catch(Exception e){session=null;models=new JSONArray();message=e instanceof IOException?e.getMessage():"Xác thực ChatGPT thất bại. Hãy kết nối lại.";}finally{pending=false;}});return;
        }catch(SocketTimeoutException ignored){}catch(IOException e){if(server.isClosed())return;}}
        }catch(Exception ignored){}finally{if(listener==server){stopListener();message="Phiên đăng nhập hết hạn. Hãy thử lại.";}}
    }
    private static byte[] form(String... kv)throws Exception{StringBuilder b=new StringBuilder();for(int i=0;i<kv.length;i+=2){if(i>0)b.append('&');b.append(URLEncoder.encode(kv[i],"UTF-8")).append('=').append(URLEncoder.encode(kv[i+1],"UTF-8"));}return b.toString().getBytes(StandardCharsets.UTF_8);}
    private static HttpURLConnection connection(String url,String token,byte[] body,String type,int timeout)throws Exception{
        URL u=new URL(url);if(!"https".equals(u.getProtocol())||!("auth.openai.com".equals(u.getHost())||"api.openai.com".equals(u.getHost()))||u.getUserInfo()!=null||(u.getPort()!=-1&&u.getPort()!=443))throw fail("Địa chỉ máy chủ không hợp lệ");
        HttpURLConnection c=(HttpURLConnection)u.openConnection();c.setInstanceFollowRedirects(false);c.setConnectTimeout(20000);c.setReadTimeout(timeout);c.setUseCaches(false);if(token!=null)c.setRequestProperty("Authorization","Bearer "+token);if(body!=null){c.setRequestMethod("POST");c.setDoOutput(true);c.setRequestProperty("Content-Type",type);c.setFixedLengthStreamingMode(body.length);try(OutputStream o=c.getOutputStream()){o.write(body);}}return c;
    }
    private static void check(HttpURLConnection c)throws Exception{int status=c.getResponseCode();if(status<200||status>=300)throw fail(status==429?"Hết hạn mức. Kiểm tra ChatGPT Settings → Usage.":status==401?"Phiên ChatGPT không còn hiệu lực (401).":"OpenAI trả lỗi HTTP "+status);}
    private static JSONObject json(String url,String token,byte[] body,String type)throws Exception{HttpURLConnection c=connection(url,token,body,type,45000);try{check(c);try(InputStream in=c.getInputStream()){ByteArrayOutputStream b=new ByteArrayOutputStream();byte[] buf=new byte[8192];int n;while((n=in.read(buf))!=-1){if(b.size()+n>4*1024*1024)throw fail("Phản hồi quá lớn");b.write(buf,0,n);}return new JSONObject(b.toString("UTF-8"));}}finally{c.disconnect();}}
    private JSONObject verifyID(String token,String id,String nonce)throws Exception{
        if(token.length()>50000)throw fail("ID token không hợp lệ");String[] p=token.split("\\.");if(p.length!=3)throw fail("ID token không hợp lệ");JSONObject h=new JSONObject(new String(unb64(p[0]),StandardCharsets.UTF_8)),v=new JSONObject(new String(unb64(p[1]),StandardCharsets.UTF_8));String alg=h.getString("alg"),kid=h.getString("kid");String jca=alg.equals("RS256")?"SHA256withRSA":alg.equals("RS384")?"SHA384withRSA":alg.equals("RS512")?"SHA512withRSA":null;if(jca==null)throw fail("Thuật toán ID token không hỗ trợ");
        JSONArray keys=json(ISS+"/.well-known/jwks.json",null,null,null).getJSONArray("keys");boolean verified=false;for(int i=0;i<keys.length();i++){JSONObject k=keys.getJSONObject(i);if(!kid.equals(k.optString("kid"))||!"RSA".equals(k.optString("kty"))||(k.has("alg")&&!alg.equals(k.optString("alg")))||(k.has("use")&&!"sig".equals(k.optString("use"))))continue;PublicKey pub=KeyFactory.getInstance("RSA").generatePublic(new RSAPublicKeySpec(new BigInteger(1,unb64(k.getString("n"))),new BigInteger(1,unb64(k.getString("e")))));Signature sig=Signature.getInstance(jca);sig.initVerify(pub);sig.update((p[0]+"."+p[1]).getBytes(StandardCharsets.US_ASCII));verified=sig.verify(unb64(p[2]));if(verified)break;}
        long now=System.currentTimeMillis()/1000;Object aud=v.opt("aud");boolean audience=id.equals(aud);int count=1;if(aud instanceof JSONArray){JSONArray a=(JSONArray)aud;count=a.length();for(int i=0;i<a.length();i++)if(id.equals(a.optString(i)))audience=true;}
        if(!verified||!ISS.equals(v.optString("iss"))||!audience||(count>1&&!id.equals(v.optString("azp")))||(v.has("azp")&&!id.equals(v.optString("azp")))||!nonce.equals(v.optString("nonce"))||v.optLong("exp",0)<=now||v.optLong("nbf",0)>now+30||v.optString("sub").isEmpty())throw fail("Không xác minh được ID token.");return v;
    }
    private void validateToken(JSONObject t)throws Exception{long life=t.optLong("expires_in",0);if(t.optString("access_token").isEmpty()||life<=0||life>86400*30L||!granted(t))throw fail("Quyền sử dụng ChatGPT không hợp lệ");t.put("expires",System.currentTimeMillis()+life*1000);}
    private String access()throws Exception{if(session==null||!granted(session))throw fail("Chưa cấp quyền ChatGPT. Vào Cài đặt để kết nối.");if(session.optLong("expires")>System.currentTimeMillis()+60000)return session.getString("access_token");String refresh=session.optString("refresh_token");if(refresh.isEmpty())throw fail("Phiên hết hạn. Đăng xuất và kết nối lại.");try{JSONObject t=json(TOKEN,null,form("grant_type","refresh_token","client_id",client,"refresh_token",refresh,"resource",API),"application/x-www-form-urlencoded");JSONObject next=new JSONObject(session.toString());Iterator<String> it=t.keys();while(it.hasNext()){String k=it.next();next.put(k,t.get(k));}if(!t.has("access_token")||!t.has("expires_in"))throw fail("Không gia hạn được phiên");validateToken(next);session=next;save();return session.getString("access_token");}catch(Exception e){message="Không gia hạn được phiên. Hãy kiểm tra mạng hoặc đăng xuất và kết nối lại.";throw fail(message);}}
    private JSONArray catalog()throws Exception{JSONObject r=json(API+"/models",access(),null,null);JSONArray a=r.getJSONArray("models"),out=new JSONArray();for(int i=0;i<a.length();i++){JSONObject m=a.getJSONObject(i);if("list".equals(m.optString("visibility"))&&!m.optString("slug").isEmpty())out.put(obj("id",m.getString("slug"),"name",m.optString("display_name",m.getString("slug"))));}models=out;if(out.length()==0)throw fail("Không có model được cấp quyền");return out;}
    private String recognize(JSONObject b)throws Exception{String model=b.getString("model"),prompt=b.getString("prompt");JSONArray images=b.getJSONArray("images");if(prompt.isEmpty()||prompt.length()>50000||images.length()>20)throw fail("Yêu cầu OCR quá lớn hoặc không hợp lệ");boolean available=false;for(int i=0;i<models.length();i++)if(model.equals(models.getJSONObject(i).optString("id")))available=true;if(!available)throw fail("Chọn model được cấp quyền trước khi OCR");JSONArray content=new JSONArray().put(obj("type","input_text","text",prompt));long total=0;for(int i=0;i<images.length();i++){String image=images.getString(i);total+=image.length();if(total>30*1024*1024||!(image.startsWith("data:image/png;base64,")||image.startsWith("data:image/jpeg;base64,")))throw fail("Ảnh không hợp lệ hoặc quá lớn");content.put(obj("type","input_image","image_url",image,"detail","high"));}
        byte[] data=obj("model",model,"store",false,"stream",true,"input",new JSONArray().put(obj("role","user","content",content))).toString().getBytes(StandardCharsets.UTF_8);
        HttpURLConnection c=connection(API+"/responses",access(),data,"application/json",240000);try{check(c);try(InputStream in=new BufferedInputStream(c.getInputStream())){StringBuilder text=new StringBuilder(),event=new StringBuilder();boolean complete=false;String l;while((l=line(in,2000000))!=null){if(l.startsWith("data:")){if(event.length()>2000000)throw fail("Phản hồi quá lớn");if(event.length()>0)event.append('\n');event.append(l.substring(5).trim());}else if(l.isEmpty()&&event.length()>0){String payload=event.toString();event.setLength(0);if(payload.equals("[DONE]"))continue;JSONObject e=new JSONObject(payload);String type=e.optString("type");if(type.equals("response.output_text.delta"))text.append(e.optString("delta"));if(type.equals("response.failed")||type.equals("response.incomplete")||type.equals("error"))throw fail("OpenAI không hoàn tất OCR. Kiểm tra quyền và hạn mức.");if(type.equals("response.completed")){JSONObject response=e.optJSONObject("response");if(response!=null&&response.has("status")&&!"completed".equals(response.optString("status")))throw fail("Phản hồi chưa hoàn tất");complete=true;if(text.length()==0&&response!=null){JSONArray output=response.optJSONArray("output");if(output!=null)for(int j=0;j<output.length();j++){JSONObject o=output.optJSONObject(j);JSONArray a=o==null?null:o.optJSONArray("content");if(a!=null)for(int k=0;k<a.length();k++){JSONObject x=a.optJSONObject(k);if(x!=null&&"output_text".equals(x.optString("type")))text.append(x.optString("text"));}}}}if(text.length()>600000)throw fail("Kết quả quá dài");}}
        if(!complete||text.toString().trim().isEmpty())throw fail("Phản hồi chưa hoàn tất hoặc không có nội dung");return text.toString();}}finally{c.disconnect();}}
    private JSONObject logout()throws Exception{stopListener();JSONObject old=session;session=null;models=new JSONArray();try{save();}catch(Exception e){prefs.edit().remove("record:"+client).remove("active").commit();}boolean revoked=false;try{if(old!=null&&!old.optString("refresh_token").isEmpty()){String ep=json(ISS+"/.well-known/openid-configuration",null,null,null).getString("revocation_endpoint");if(!"auth.openai.com".equals(new URL(ep).getHost()))throw fail("Revocation không hợp lệ");HttpURLConnection c=connection(ep,null,form("token",old.getString("refresh_token"),"token_type_hint","refresh_token","client_id",client),"application/x-www-form-urlencoded",15000);try{check(c);revoked=true;}finally{c.disconnect();}}}catch(Exception ignored){}message=revoked?"Đã đăng xuất":"Đã xóa phiên cục bộ. Có thể thu hồi quyền trong ChatGPT Settings.";return status();}
    void close(){closed=true;stopListener();executor.shutdownNow();}
}
