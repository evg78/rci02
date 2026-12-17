.class Lru/rci02/assistant/MainActivity$15;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->bkExtract(Ljava/lang/String;Z)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$overwrite:Z

.field final synthetic val$reqId:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;ZLjava/lang/String;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 851
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$15;->this$0:Lru/rci02/assistant/MainActivity;

    iput-boolean p2, p0, Lru/rci02/assistant/MainActivity$15;->val$overwrite:Z

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$15;->val$reqId:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 7

    .prologue
    .line 854
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$15;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$2800(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Reader_;

    move-result-object v0

    if-nez v0, :cond_32

    new-instance v0, Ljava/io/IOException;

    const-string v1, "\u043a\u043e\u043f\u0438\u044f \u043d\u0435 \u043e\u0442\u043a\u0440\u044b\u0442\u0430"

    invoke-direct {v0, v1}, Ljava/io/IOException;-><init>(Ljava/lang/String;)V

    throw v0
    :try_end_10
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_10} :catch_10

    .line 859
    :catch_10
    move-exception v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$15;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$15;->val$reqId:Ljava/lang/String;

    const-string v3, ""

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0440\u0430\u0441\u043f\u0430\u043a\u043e\u0432\u0430\u0442\u044c \u0444\u0430\u0439\u043b\u044b \u0434\u043e\u043a\u0443\u043c\u0435\u043d\u0442\u043e\u0432: "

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

    .line 860
    :goto_31
    return-void

    .line 855
    :cond_32
    const/4 v0, 0x3

    :try_start_33
    new-array v0, v0, [I

    .line 856
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$15;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$2800(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Reader_;

    move-result-object v1

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$15;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->docsDir()Ljava/io/File;
    invoke-static {v2}, Lru/rci02/assistant/MainActivity;->access$2200(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v2

    iget-boolean v3, p0, Lru/rci02/assistant/MainActivity$15;->val$overwrite:Z

    new-instance v4, Lru/rci02/assistant/MainActivity$15$1;

    invoke-direct {v4, p0}, Lru/rci02/assistant/MainActivity$15$1;-><init>(Lru/rci02/assistant/MainActivity$15;)V

    invoke-virtual {v1, v2, v3, v0, v4}, Lru/rci02/assistant/BackupZip$Reader_;->extractDocs(Ljava/io/File;Z[ILru/rci02/assistant/BackupZip$Progress;)I

    .line 857
    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1}, Lorg/json/JSONObject;-><init>()V

    const-string v2, "added"

    const/4 v3, 0x0

    aget v3, v0, v3

    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v2, "skipped"

    const/4 v3, 0x1

    aget v3, v0, v3

    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v2, "bad"

    const/4 v3, 0x2

    aget v0, v0, v3

    invoke-virtual {v1, v2, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 858
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$15;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$15;->val$reqId:Ljava/lang/String;

    invoke-virtual {v1}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v1

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v2, v1, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    :try_end_75
    .catch Ljava/lang/Exception; {:try_start_33 .. :try_end_75} :catch_10

    goto :goto_31
.end method
