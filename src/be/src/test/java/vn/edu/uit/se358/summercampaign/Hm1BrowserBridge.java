package vn.edu.uit.se358.summercampaign;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpExchange;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;
import java.sql.DriverManager;
import org.springframework.boot.SpringApplication;

/** Loopback-only browser integration fixture, on test classpath; never part of the production jar. */
public final class Hm1BrowserBridge {
    static final ObjectMapper JSON=new ObjectMapper();
    static Map<String,Object> user(UUID id,String email) {
        return Map.of("id",id.toString(),"email",email,
            "aud","authenticated","role","authenticated","email_confirmed_at","2026-10-22T00:00:00Z",
            "app_metadata",Map.of("provider","email"),"user_metadata",Map.of("role","PRIMARY_COORDINATOR"));
    }
    static void reply(HttpExchange exchange,int status,Object payload) throws java.io.IOException {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin","http://127.0.0.1:5189");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers","authorization,apikey,content-type,x-client-info,x-supabase-api-version");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods","GET,POST,OPTIONS");
        if("OPTIONS".equals(exchange.getRequestMethod()) || status==204) {
            exchange.sendResponseHeaders(204,-1); exchange.close(); return;
        }
        var bytes=JSON.writeValueAsBytes(payload);
        exchange.getResponseHeaders().set("Content-Type","application/json");
        exchange.sendResponseHeaders(status,bytes.length);
        try(var out=exchange.getResponseBody()) { out.write(bytes); }
    }
    public static void main(String[] ignored) throws Exception {
        var properties=new LinkedHashMap<String,Object>();
        Hm1IntegrationTest.properties((name,supplier)->properties.put(name,supplier.get()));
        try(var connection=DriverManager.getConnection(Hm1IntegrationTest.pg.getJdbcUrl("postgres","postgres"),"postgres","postgres"); var sql=connection.createStatement()) {
            sql.execute("INSERT INTO profiles(id,email,full_name,role,status) VALUES ('"+Hm2IntegrationTest.COORD+"','coordinator@example.com','Test coordinator','COORDINATOR','ACTIVE') ON CONFLICT(id) DO UPDATE SET role=excluded.role,status='ACTIVE'");
            sql.execute("INSERT INTO campaigns(id,code,title,location,start_date,end_date,created_by) VALUES ('"+Hm2IntegrationTest.A+"','A','Campaign A','Test','2026-01-01','2026-12-31','"+Hm1IntegrationTest.ADMIN+"'),('"+Hm2IntegrationTest.B+"','B','Campaign B','Test','2026-01-01','2026-12-31','"+Hm1IntegrationTest.ADMIN+"') ON CONFLICT(id) DO NOTHING");
        }
        var identities=Map.of("user@example.com",Hm1IntegrationTest.USER,"admin@example.com",Hm1IntegrationTest.ADMIN,"coordinator@example.com",Hm2IntegrationTest.COORD);
        Hm1IntegrationTest.jwks.createContext("/auth/v1/token",exchange->{
            if("OPTIONS".equals(exchange.getRequestMethod())) { reply(exchange,204,null); return; }
            try {
                var input=JSON.readTree(exchange.getRequestBody());
                var email=input.path("email").asText();
                var identity=identities.get(email);
                if(identity==null || !"LocalBridge123!".equals(input.path("password").asText())) {
                    reply(exchange,400,Map.of("code","invalid_credentials","msg","Invalid login credentials")); return;
                }
                var payload=new LinkedHashMap<String,Object>();
                payload.put("access_token",Hm1IntegrationTest.token(identity));
                payload.put("token_type","bearer"); payload.put("expires_in",3600);
                payload.put("expires_at",Instant.now().plusSeconds(3600).getEpochSecond());
                payload.put("refresh_token","local-only-refresh-token"); payload.put("user",user(identity,email));
                reply(exchange,200,payload);
            } catch(Exception ex) { reply(exchange,400,Map.of("msg","Invalid test request")); }
        });
        Hm1IntegrationTest.jwks.createContext("/auth/v1/user",exchange->reply(exchange,200,user(Hm1IntegrationTest.USER,"user@example.com")));
        Hm1IntegrationTest.jwks.createContext("/auth/v1/logout",exchange->reply(exchange,204,null));
        properties.put("server.address","127.0.0.1"); properties.put("server.port",8089);
        properties.put("app.cors.allowed-origins","http://127.0.0.1:5189");
        var args=properties.entrySet().stream().map(e->"--"+e.getKey()+"="+e.getValue()).toArray(String[]::new);
        var context=SpringApplication.run(SummerCampaignApplication.class,args);
        Runtime.getRuntime().addShutdownHook(new Thread(()->{
            context.close();
            try { Hm1IntegrationTest.stop(); } catch(Exception ex) { /* Disposable test resources only. */ }
        }));
        System.out.println("HM1_BRIDGE_SUPABASE_URL="+Hm1IntegrationTest.issuer.replace("/auth/v1",""));
        System.out.println("HM1_BRIDGE_READY: API http://127.0.0.1:8089; fixture password LocalBridge123!");
        Thread.currentThread().join();
    }
}
