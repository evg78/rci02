.class Lru/rci02/assistant/MainActivity$6;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->onActivityResult(IILandroid/content/Intent;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$dst:Landroid/net/Uri;

.field final synthetic val$rid:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 388
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$6;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$6;->val$dst:Landroid/net/Uri;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$6;->val$rid:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 7

    .prologue
    .line 391
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$6;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$500(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v0

    if-eqz v0, :cond_14

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$6;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$500(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v0

    invoke-virtual {v0}, Ljava/io/File;->isFile()Z

    move-result v0

    if-nez v0, :cond_3e

    :cond_14
    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u043a\u043e\u043f\u0438\u044f \u043d\u0435 \u0433\u043e\u0442\u043e\u0432\u0430"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_1c
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_1c} :catch_1c

    .line 399
    :catch_1c
    move-exception v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$6;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$6;->val$rid:Ljava/lang/String;

    const-string v3, ""

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043e\u0445\u0440\u0430\u043d\u0438\u0442\u044c \u043a\u043e\u043f\u0438\u044e: "

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    # invokes: Lru/rci02/assistant/MainActivity;->errText(Ljava/lang/Exception;)Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$800(Ljava/lang/Exception;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v1, v2, v3, v0}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 400
    :goto_3d
    return-void

    .line 392
    :cond_3e
    :try_start_3e
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$6;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$6;->val$dst:Landroid/net/Uri;

    invoke-virtual {v0, v1}, Landroid/content/ContentResolver;->openOutputStream(Landroid/net/Uri;)Ljava/io/OutputStream;

    move-result-object v1

    .line 393
    if-nez v1, :cond_54

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u043d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c \u0444\u0430\u0439\u043b \u0434\u043b\u044f \u0437\u0430\u043f\u0438\u0441\u0438"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 394
    :cond_54
    new-instance v2, Ljava/io/FileInputStream;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$6;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$500(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v0

    invoke-direct {v2, v0}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    :try_end_5f
    .catch Ljava/lang/Exception; {:try_start_3e .. :try_end_5f} :catch_1c

    .line 395
    :try_start_5f
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$6;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->copyAll(Ljava/io/InputStream;Ljava/io/OutputStream;)J
    invoke-static {v0, v2, v1}, Lru/rci02/assistant/MainActivity;->access$600(Lru/rci02/assistant/MainActivity;Ljava/io/InputStream;Ljava/io/OutputStream;)J

    move-result-wide v4

    invoke-virtual {v1}, Ljava/io/OutputStream;->flush()V
    :try_end_68
    .catchall {:try_start_5f .. :try_end_68} :catchall_98

    :try_start_68
    invoke-virtual {v2}, Ljava/io/InputStream;->close()V
    :try_end_6b
    .catch Ljava/io/IOException; {:try_start_68 .. :try_end_6b} :catch_a0
    .catch Ljava/lang/Exception; {:try_start_68 .. :try_end_6b} :catch_1c

    :goto_6b
    :try_start_6b
    invoke-virtual {v1}, Ljava/io/OutputStream;->close()V

    .line 396
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    const-string v1, "where"

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$6;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$6;->val$dst:Landroid/net/Uri;

    # invokes: Lru/rci02/assistant/MainActivity;->displayName(Landroid/net/Uri;)Ljava/lang/String;
    invoke-static {v2, v3}, Lru/rci02/assistant/MainActivity;->access$400(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "size"

    invoke-virtual {v0, v1, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 397
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$6;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkDiscard()V
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$700(Lru/rci02/assistant/MainActivity;)V

    .line 398
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$6;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$6;->val$rid:Ljava/lang/String;

    invoke-virtual {v0}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v1, v2, v0, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    :try_end_97
    .catch Ljava/lang/Exception; {:try_start_6b .. :try_end_97} :catch_1c

    goto :goto_3d

    .line 395
    :catchall_98
    move-exception v0

    :try_start_99
    invoke-virtual {v2}, Ljava/io/InputStream;->close()V
    :try_end_9c
    .catch Ljava/io/IOException; {:try_start_99 .. :try_end_9c} :catch_a2
    .catch Ljava/lang/Exception; {:try_start_99 .. :try_end_9c} :catch_1c

    :goto_9c
    :try_start_9c
    invoke-virtual {v1}, Ljava/io/OutputStream;->close()V

    throw v0
    :try_end_a0
    .catch Ljava/lang/Exception; {:try_start_9c .. :try_end_a0} :catch_1c

    :catch_a0
    move-exception v0

    goto :goto_6b

    :catch_a2
    move-exception v2

    goto :goto_9c
.end method
