.class Lru/rci02/assistant/MainActivity$18;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->httpCall(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$body:Ljava/lang/String;

.field final synthetic val$headers:Ljava/lang/String;

.field final synthetic val$id:Ljava/lang/String;

.field final synthetic val$method:Ljava/lang/String;

.field final synthetic val$timeout:I

.field final synthetic val$url:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 8
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 997
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$18;->val$url:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    iput p4, p0, Lru/rci02/assistant/MainActivity$18;->val$timeout:I

    iput-object p5, p0, Lru/rci02/assistant/MainActivity$18;->val$method:Ljava/lang/String;

    iput-object p6, p0, Lru/rci02/assistant/MainActivity$18;->val$headers:Ljava/lang/String;

    iput-object p7, p0, Lru/rci02/assistant/MainActivity$18;->val$body:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 13

    .prologue
    const/4 v4, 0x1

    const/4 v5, 0x0

    .line 999
    const/4 v1, 0x0

    .line 1001
    :try_start_3
    new-instance v2, Ljava/net/URL;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$18;->val$url:Ljava/lang/String;

    invoke-direct {v2, v0}, Ljava/net/URL;-><init>(Ljava/lang/String;)V

    .line 1003
    const-string v0, "https"

    invoke-virtual {v2}, Ljava/net/URL;->getProtocol()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v0, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_2c

    const-string v0, "http"

    invoke-virtual {v2}, Ljava/net/URL;->getProtocol()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v0, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_9f

    invoke-virtual {v2}, Ljava/net/URL;->getHost()Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->isLoopback(Ljava/lang/String;)Z
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$3000(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_9f

    :cond_2c
    move v0, v4

    .line 1004
    :goto_2d
    iget-object v3, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v2}, Ljava/net/URL;->getHost()Ljava/lang/String;

    move-result-object v6

    # invokes: Lru/rci02/assistant/MainActivity;->hostAllowed(Ljava/lang/String;)Z
    invoke-static {v3, v6}, Lru/rci02/assistant/MainActivity;->access$3100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Z

    move-result v3

    .line 1005
    if-eqz v0, :cond_3b

    if-nez v3, :cond_a1

    :cond_3b
    new-instance v0, Ljava/io/IOException;

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v6, "\u0410\u0434\u0440\u0435\u0441 \u043d\u0435 \u0440\u0430\u0437\u0440\u0435\u0448\u0451\u043d: "

    invoke-virtual {v3, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v2}, Ljava/net/URL;->getHost()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v3, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-direct {v0, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_58
    .catch Ljava/net/SocketTimeoutException; {:try_start_3 .. :try_end_58} :catch_58
    .catch Ljava/net/UnknownHostException; {:try_start_3 .. :try_end_58} :catch_2f9
    .catch Ljava/io/IOException; {:try_start_3 .. :try_end_58} :catch_2f4
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_58} :catch_277
    .catchall {:try_start_3 .. :try_end_58} :catchall_2d5

    .line 1033
    :catch_58
    move-exception v0

    move-object v0, v1

    .line 1034
    :goto_5a
    :try_start_5a
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "window.__native.onHttp("

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v3}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    const-string v3, ",0,\"\","

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    const-string v3, "\u041f\u0440\u0435\u0432\u044b\u0448\u0435\u043d\u043e \u0432\u0440\u0435\u043c\u044f \u043e\u0436\u0438\u0434\u0430\u043d\u0438\u044f \u043e\u0442\u0432\u0435\u0442\u0430 \u0441\u0435\u0440\u0432\u0438\u0441\u0430"

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v3}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    const-string v3, ")"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    # invokes: Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    invoke-static {v1, v2}, Lru/rci02/assistant/MainActivity;->access$1100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    :try_end_8e
    .catchall {:try_start_5a .. :try_end_8e} :catchall_2e9

    .line 1043
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$3200(Lru/rci02/assistant/MainActivity;)Ljava/util/Map;

    move-result-object v1

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    invoke-interface {v1, v2}, Ljava/util/Map;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    .line 1044
    if-eqz v0, :cond_9e

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 1046
    :cond_9e
    :goto_9e
    return-void

    :cond_9f
    move v0, v5

    .line 1003
    goto :goto_2d

    .line 1006
    :cond_a1
    :try_start_a1
    invoke-virtual {v2}, Ljava/net/URL;->openConnection()Ljava/net/URLConnection;

    move-result-object v0

    check-cast v0, Ljava/net/HttpURLConnection;
    :try_end_a7
    .catch Ljava/net/SocketTimeoutException; {:try_start_a1 .. :try_end_a7} :catch_58
    .catch Ljava/net/UnknownHostException; {:try_start_a1 .. :try_end_a7} :catch_2f9
    .catch Ljava/io/IOException; {:try_start_a1 .. :try_end_a7} :catch_2f4
    .catch Ljava/lang/Exception; {:try_start_a1 .. :try_end_a7} :catch_277
    .catchall {:try_start_a1 .. :try_end_a7} :catchall_2d5

    .line 1007
    :try_start_a7
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$3200(Lru/rci02/assistant/MainActivity;)Ljava/util/Map;

    move-result-object v1

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    invoke-interface {v1, v2, v0}, Ljava/util/Map;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    .line 1008
    const/16 v1, 0x4e20

    invoke-virtual {v0, v1}, Ljava/net/HttpURLConnection;->setConnectTimeout(I)V

    .line 1009
    iget v1, p0, Lru/rci02/assistant/MainActivity$18;->val$timeout:I

    invoke-virtual {v0, v1}, Ljava/net/HttpURLConnection;->setReadTimeout(I)V

    .line 1010
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->val$method:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/net/HttpURLConnection;->setRequestMethod(Ljava/lang/String;)V

    .line 1011
    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Ljava/net/HttpURLConnection;->setInstanceFollowRedirects(Z)V

    .line 1012
    new-instance v2, Lorg/json/JSONObject;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->val$headers:Ljava/lang/String;

    invoke-direct {v2, v1}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    .line 1013
    invoke-virtual {v2}, Lorg/json/JSONObject;->keys()Ljava/util/Iterator;

    move-result-object v3

    .line 1014
    :goto_d0
    invoke-interface {v3}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_e7

    invoke-interface {v3}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Ljava/lang/String;

    invoke-virtual {v2, v1}, Lorg/json/JSONObject;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v0, v1, v6}, Ljava/net/HttpURLConnection;->setRequestProperty(Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_d0

    .line 1033
    :catch_e4
    move-exception v1

    goto/16 :goto_5a

    .line 1015
    :cond_e7
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->val$body:Ljava/lang/String;

    if-eqz v1, :cond_119

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->val$body:Ljava/lang/String;

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v1

    if-lez v1, :cond_119

    const-string v1, "GET"

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$18;->val$method:Ljava/lang/String;

    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_119

    .line 1016
    const/4 v1, 0x1

    invoke-virtual {v0, v1}, Ljava/net/HttpURLConnection;->setDoOutput(Z)V

    .line 1017
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->val$body:Ljava/lang/String;

    # getter for: Lru/rci02/assistant/MainActivity;->UTF8:Ljava/nio/charset/Charset;
    invoke-static {}, Lru/rci02/assistant/MainActivity;->access$2100()Ljava/nio/charset/Charset;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v1

    .line 1018
    array-length v2, v1

    invoke-virtual {v0, v2}, Ljava/net/HttpURLConnection;->setFixedLengthStreamingMode(I)V

    .line 1019
    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->getOutputStream()Ljava/io/OutputStream;
    :try_end_112
    .catch Ljava/net/SocketTimeoutException; {:try_start_a7 .. :try_end_112} :catch_e4
    .catch Ljava/net/UnknownHostException; {:try_start_a7 .. :try_end_112} :catch_150
    .catch Ljava/io/IOException; {:try_start_a7 .. :try_end_112} :catch_19c
    .catch Ljava/lang/Exception; {:try_start_a7 .. :try_end_112} :catch_2f0
    .catchall {:try_start_a7 .. :try_end_112} :catchall_2e9

    move-result-object v2

    .line 1020
    :try_start_113
    invoke-virtual {v2, v1}, Ljava/io/OutputStream;->write([B)V
    :try_end_116
    .catchall {:try_start_113 .. :try_end_116} :catchall_197

    :try_start_116
    invoke-virtual {v2}, Ljava/io/OutputStream;->close()V

    .line 1022
    :cond_119
    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->getResponseCode()I

    move-result v7

    .line 1023
    const/16 v1, 0x190

    if-lt v7, v1, :cond_1f6

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->getErrorStream()Ljava/io/InputStream;

    move-result-object v1

    move-object v6, v1

    .line 1024
    :goto_126
    const-string v1, ""

    .line 1025
    if-eqz v6, :cond_20d

    .line 1026
    new-instance v8, Ljava/io/ByteArrayOutputStream;

    invoke-direct {v8}, Ljava/io/ByteArrayOutputStream;-><init>()V

    .line 1027
    const/16 v1, 0x4000

    new-array v1, v1, [B

    const-wide/16 v2, 0x0

    .line 1028
    :cond_135
    invoke-virtual {v6, v1}, Ljava/io/InputStream;->read([B)I

    move-result v9

    if-lez v9, :cond_1fd

    const/4 v10, 0x0

    invoke-virtual {v8, v1, v10, v9}, Ljava/io/ByteArrayOutputStream;->write([BII)V

    int-to-long v10, v9

    add-long/2addr v2, v10

    const-wide/32 v10, 0x2000000

    cmp-long v9, v2, v10

    if-lez v9, :cond_135

    new-instance v1, Ljava/io/IOException;

    const-string v2, "\u0421\u043b\u0438\u0448\u043a\u043e\u043c \u0431\u043e\u043b\u044c\u0448\u043e\u0439 \u043e\u0442\u0432\u0435\u0442"

    invoke-direct {v1, v2}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v1
    :try_end_150
    .catch Ljava/net/SocketTimeoutException; {:try_start_116 .. :try_end_150} :catch_e4
    .catch Ljava/net/UnknownHostException; {:try_start_116 .. :try_end_150} :catch_150
    .catch Ljava/io/IOException; {:try_start_116 .. :try_end_150} :catch_19c
    .catch Ljava/lang/Exception; {:try_start_116 .. :try_end_150} :catch_2f0
    .catchall {:try_start_116 .. :try_end_150} :catchall_2e9

    .line 1035
    :catch_150
    move-exception v1

    .line 1036
    :goto_151
    :try_start_151
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "window.__native.onHttp("

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v3}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    const-string v3, ",0,\"\","

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    const-string v3, "\u041d\u0435\u0442 \u043f\u043e\u0434\u043a\u043b\u044e\u0447\u0435\u043d\u0438\u044f \u043a \u0441\u0435\u0442\u0438 (\u043d\u0435 \u0443\u0434\u0430\u0451\u0442\u0441\u044f \u043d\u0430\u0439\u0442\u0438 \u0441\u0435\u0440\u0432\u0435\u0440)"

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v3}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    const-string v3, ")"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    # invokes: Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    invoke-static {v1, v2}, Lru/rci02/assistant/MainActivity;->access$1100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    :try_end_185
    .catchall {:try_start_151 .. :try_end_185} :catchall_2e9

    .line 1043
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$3200(Lru/rci02/assistant/MainActivity;)Ljava/util/Map;

    move-result-object v1

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    invoke-interface {v1, v2}, Ljava/util/Map;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    .line 1044
    if-eqz v0, :cond_9e

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->disconnect()V

    goto/16 :goto_9e

    .line 1020
    :catchall_197
    move-exception v1

    :try_start_198
    invoke-virtual {v2}, Ljava/io/OutputStream;->close()V

    throw v1
    :try_end_19c
    .catch Ljava/net/SocketTimeoutException; {:try_start_198 .. :try_end_19c} :catch_e4
    .catch Ljava/net/UnknownHostException; {:try_start_198 .. :try_end_19c} :catch_150
    .catch Ljava/io/IOException; {:try_start_198 .. :try_end_19c} :catch_19c
    .catch Ljava/lang/Exception; {:try_start_198 .. :try_end_19c} :catch_2f0
    .catchall {:try_start_198 .. :try_end_19c} :catchall_2e9

    .line 1037
    :catch_19c
    move-exception v1

    move-object v2, v1

    move-object v3, v0

    .line 1038
    :goto_19f
    :try_start_19f
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$3200(Lru/rci02/assistant/MainActivity;)Ljava/util/Map;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    invoke-interface {v0, v1}, Ljava/util/Map;->containsKey(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_25b

    move v0, v4

    .line 1039
    :goto_1ae
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "window.__native.onHttp("

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    iget-object v5, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v5}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    const-string v5, ",0,\"\","

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    if-eqz v0, :cond_25e

    const-string v0, "cancelled"

    :goto_1cf
    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v2, ")"

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    invoke-static {v1, v0}, Lru/rci02/assistant/MainActivity;->access$1100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    :try_end_1e4
    .catchall {:try_start_19f .. :try_end_1e4} :catchall_2ed

    .line 1043
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$3200(Lru/rci02/assistant/MainActivity;)Ljava/util/Map;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    invoke-interface {v0, v1}, Ljava/util/Map;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    .line 1044
    if-eqz v3, :cond_9e

    invoke-virtual {v3}, Ljava/net/HttpURLConnection;->disconnect()V

    goto/16 :goto_9e

    .line 1023
    :cond_1f6
    :try_start_1f6
    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->getInputStream()Ljava/io/InputStream;

    move-result-object v1

    move-object v6, v1

    goto/16 :goto_126

    .line 1029
    :cond_1fd
    invoke-virtual {v6}, Ljava/io/InputStream;->close()V

    .line 1030
    invoke-virtual {v8}, Ljava/io/ByteArrayOutputStream;->toByteArray()[B

    move-result-object v2

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    const-string v9, "b64"

    invoke-virtual {v3, v9}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v9

    if-eqz v9, :cond_utf8_b64

    const/4 v9, 0x2

    invoke-static {v2, v9}, Landroid/util/Base64;->encodeToString([BI)Ljava/lang/String;

    move-result-object v1

    goto :cond_20d

    :cond_utf8_b64
    new-instance v1, Ljava/lang/String;

    # getter for: Lru/rci02/assistant/MainActivity;->UTF8:Ljava/nio/charset/Charset;
    invoke-static {}, Lru/rci02/assistant/MainActivity;->access$2100()Ljava/nio/charset/Charset;

    move-result-object v3

    invoke-direct {v1, v2, v3}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    .line 1032
    :cond_20d
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v6, "window.__native.onHttp("

    invoke-virtual {v3, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    iget-object v6, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v6}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v3, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    const-string v6, ","

    invoke-virtual {v3, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v3, v7}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v3

    const-string v6, ","

    invoke-virtual {v3, v6}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v3, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v3, ",\"\")"

    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    # invokes: Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    invoke-static {v2, v1}, Lru/rci02/assistant/MainActivity;->access$1100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    :try_end_249
    .catch Ljava/net/SocketTimeoutException; {:try_start_1f6 .. :try_end_249} :catch_e4
    .catch Ljava/net/UnknownHostException; {:try_start_1f6 .. :try_end_249} :catch_150
    .catch Ljava/io/IOException; {:try_start_1f6 .. :try_end_249} :catch_19c
    .catch Ljava/lang/Exception; {:try_start_1f6 .. :try_end_249} :catch_2f0
    .catchall {:try_start_1f6 .. :try_end_249} :catchall_2e9

    .line 1043
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$3200(Lru/rci02/assistant/MainActivity;)Ljava/util/Map;

    move-result-object v1

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    invoke-interface {v1, v2}, Ljava/util/Map;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    .line 1044
    if-eqz v0, :cond_9e

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->disconnect()V

    goto/16 :goto_9e

    :cond_25b
    move v0, v5

    .line 1038
    goto/16 :goto_1ae

    .line 1039
    :cond_25e
    :try_start_25e
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "\u041e\u0448\u0438\u0431\u043a\u0430 \u0441\u0435\u0442\u0438: "

    invoke-virtual {v0, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v2}, Ljava/io/IOException;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    goto/16 :goto_1cf

    .line 1040
    :catch_277
    move-exception v0

    move-object v2, v0

    move-object v3, v1

    .line 1041
    :goto_27a
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "window.__native.onHttp("

    invoke-virtual {v1, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    iget-object v4, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v4}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v1, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v4, ",0,\"\","

    invoke-virtual {v1, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "\u041e\u0448\u0438\u0431\u043a\u0430 \u0437\u0430\u043f\u0440\u043e\u0441\u0430: "

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v2}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v2}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, ")"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    # invokes: Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    :try_end_2c3
    .catchall {:try_start_25e .. :try_end_2c3} :catchall_2ed

    .line 1043
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$3200(Lru/rci02/assistant/MainActivity;)Ljava/util/Map;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    invoke-interface {v0, v1}, Ljava/util/Map;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    .line 1044
    if-eqz v3, :cond_9e

    invoke-virtual {v3}, Ljava/net/HttpURLConnection;->disconnect()V

    goto/16 :goto_9e

    .line 1043
    :catchall_2d5
    move-exception v0

    move-object v2, v0

    move-object v3, v1

    :goto_2d8
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$18;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$3200(Lru/rci02/assistant/MainActivity;)Ljava/util/Map;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$18;->val$id:Ljava/lang/String;

    invoke-interface {v0, v1}, Ljava/util/Map;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    .line 1044
    if-eqz v3, :cond_2e8

    invoke-virtual {v3}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 1045
    :cond_2e8
    throw v2

    .line 1043
    :catchall_2e9
    move-exception v1

    move-object v2, v1

    move-object v3, v0

    goto :goto_2d8

    :catchall_2ed
    move-exception v0

    move-object v2, v0

    goto :goto_2d8

    .line 1040
    :catch_2f0
    move-exception v1

    move-object v2, v1

    move-object v3, v0

    goto :goto_27a

    .line 1037
    :catch_2f4
    move-exception v0

    move-object v2, v0

    move-object v3, v1

    goto/16 :goto_19f

    .line 1035
    :catch_2f9
    move-exception v0

    move-object v0, v1

    goto/16 :goto_151
.end method
