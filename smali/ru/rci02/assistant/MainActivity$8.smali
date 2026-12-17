.class Lru/rci02/assistant/MainActivity$8;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->finishPhoto(Ljava/lang/String;Landroid/net/Uri;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$from:Landroid/net/Uri;

.field final synthetic val$reqId:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 602
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$8;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$8;->val$from:Landroid/net/Uri;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$8;->val$reqId:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 9

    .prologue
    .line 605
    :try_start_0
    new-instance v2, Ljava/io/File;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$8;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->camDir()Ljava/io/File;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1200(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v0

    const-string v1, "raw.jpg"

    invoke-direct {v2, v0, v1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 606
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$8;->val$from:Landroid/net/Uri;

    if-eqz v0, :cond_77

    .line 607
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$8;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$8;->val$from:Landroid/net/Uri;

    invoke-virtual {v0, v1}, Landroid/content/ContentResolver;->openInputStream(Landroid/net/Uri;)Ljava/io/InputStream;

    move-result-object v3

    .line 608
    if-nez v3, :cond_34

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u0424\u0430\u0439\u043b \u043d\u0435\u0434\u043e\u0441\u0442\u0443\u043f\u0435\u043d"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_27
    .catch Ljava/lang/OutOfMemoryError; {:try_start_0 .. :try_end_27} :catch_27
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_27} :catch_62

    .line 614
    :catch_27
    move-exception v0

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$8;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$8;->val$reqId:Ljava/lang/String;

    const-string v2, ""

    const-string v3, "\u041d\u0435 \u0445\u0432\u0430\u0442\u0438\u043b\u043e \u043f\u0430\u043c\u044f\u0442\u0438 \u0434\u043b\u044f \u0441\u043d\u0438\u043c\u043a\u0430. \u0417\u0430\u043a\u0440\u043e\u0439\u0442\u0435 \u0434\u0440\u0443\u0433\u0438\u0435 \u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u044f \u0438\u043b\u0438 \u0432\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u0444\u043e\u0442\u043e \u043c\u0435\u043d\u044c\u0448\u0435\u0433\u043e \u0440\u0430\u0437\u043c\u0435\u0440\u0430."

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 616
    :goto_33
    return-void

    .line 609
    :cond_34
    :try_start_34
    new-instance v4, Ljava/io/FileOutputStream;

    invoke-direct {v4, v2}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_39
    .catch Ljava/lang/OutOfMemoryError; {:try_start_34 .. :try_end_39} :catch_27
    .catch Ljava/lang/Exception; {:try_start_34 .. :try_end_39} :catch_62

    .line 610
    const/high16 v0, 0x10000

    :try_start_3b
    new-array v5, v0, [B

    const-wide/16 v0, 0x0

    :cond_3f
    invoke-virtual {v3, v5}, Ljava/io/InputStream;->read([B)I

    move-result v6

    if-lez v6, :cond_71

    const/4 v7, 0x0

    invoke-virtual {v4, v5, v7, v6}, Ljava/io/OutputStream;->write([BII)V

    int-to-long v6, v6

    add-long/2addr v0, v6

    const-wide/32 v6, 0x3c00000

    cmp-long v6, v0, v6

    if-lez v6, :cond_3f

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u0424\u0430\u0439\u043b \u0441\u043b\u0438\u0448\u043a\u043e\u043c \u0431\u043e\u043b\u044c\u0448\u043e\u0439"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_5a
    .catchall {:try_start_3b .. :try_end_5a} :catchall_5a

    .line 611
    :catchall_5a
    move-exception v0

    :try_start_5b
    invoke-virtual {v4}, Ljava/io/OutputStream;->close()V
    :try_end_5e
    .catch Ljava/io/IOException; {:try_start_5b .. :try_end_5e} :catch_8f
    .catch Ljava/lang/OutOfMemoryError; {:try_start_5b .. :try_end_5e} :catch_27
    .catch Ljava/lang/Exception; {:try_start_5b .. :try_end_5e} :catch_62

    :goto_5e
    :try_start_5e
    invoke-virtual {v3}, Ljava/io/InputStream;->close()V
    :try_end_61
    .catch Ljava/io/IOException; {:try_start_5e .. :try_end_61} :catch_91
    .catch Ljava/lang/OutOfMemoryError; {:try_start_5e .. :try_end_61} :catch_27
    .catch Ljava/lang/Exception; {:try_start_5e .. :try_end_61} :catch_62

    :goto_61
    :try_start_61
    throw v0
    :try_end_62
    .catch Ljava/lang/OutOfMemoryError; {:try_start_61 .. :try_end_62} :catch_27
    .catch Ljava/lang/Exception; {:try_start_61 .. :try_end_62} :catch_62

    .line 615
    :catch_62
    move-exception v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$8;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$8;->val$reqId:Ljava/lang/String;

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->errText(Ljava/lang/Exception;)Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$800(Ljava/lang/Exception;)Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v1, v2, v3, v0}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_33

    .line 611
    :cond_71
    :try_start_71
    invoke-virtual {v4}, Ljava/io/OutputStream;->close()V
    :try_end_74
    .catch Ljava/io/IOException; {:try_start_71 .. :try_end_74} :catch_8b
    .catch Ljava/lang/OutOfMemoryError; {:try_start_71 .. :try_end_74} :catch_27
    .catch Ljava/lang/Exception; {:try_start_71 .. :try_end_74} :catch_62

    :goto_74
    :try_start_74
    invoke-virtual {v3}, Ljava/io/InputStream;->close()V
    :try_end_77
    .catch Ljava/io/IOException; {:try_start_74 .. :try_end_77} :catch_8d
    .catch Ljava/lang/OutOfMemoryError; {:try_start_74 .. :try_end_77} :catch_27
    .catch Ljava/lang/Exception; {:try_start_74 .. :try_end_77} :catch_62

    .line 613
    :cond_77
    :goto_77
    :try_start_77
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$8;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$8;->val$reqId:Ljava/lang/String;

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$8;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->processPhoto(Ljava/io/File;)Lorg/json/JSONObject;
    invoke-static {v3, v2}, Lru/rci02/assistant/MainActivity;->access$1300(Lru/rci02/assistant/MainActivity;Ljava/io/File;)Lorg/json/JSONObject;

    move-result-object v2

    invoke-virtual {v2}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v2

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    :try_end_8a
    .catch Ljava/lang/OutOfMemoryError; {:try_start_77 .. :try_end_8a} :catch_27
    .catch Ljava/lang/Exception; {:try_start_77 .. :try_end_8a} :catch_62

    goto :goto_33

    .line 611
    :catch_8b
    move-exception v0

    goto :goto_74

    :catch_8d
    move-exception v0

    goto :goto_77

    :catch_8f
    move-exception v1

    goto :goto_5e

    :catch_91
    move-exception v1

    goto :goto_61
.end method
