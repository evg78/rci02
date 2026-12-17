.class Lru/rci02/assistant/MainActivity$12;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->bkFinish(Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$idsJson:Ljava/lang/String;

.field final synthetic val$reqId:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 752
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$12;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$12;->val$idsJson:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$12;->val$reqId:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 7

    .prologue
    const/4 v0, 0x0

    .line 755
    :try_start_1
    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    .line 756
    new-instance v2, Lorg/json/JSONArray;

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$12;->val$idsJson:Ljava/lang/String;

    invoke-direct {v2, v3}, Lorg/json/JSONArray;-><init>(Ljava/lang/String;)V

    .line 757
    :goto_d
    invoke-virtual {v2}, Lorg/json/JSONArray;->length()I

    move-result v3

    if-ge v0, v3, :cond_1d

    invoke-virtual {v2, v0}, Lorg/json/JSONArray;->getString(I)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v1, v3}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    add-int/lit8 v0, v0, 0x1

    goto :goto_d

    .line 758
    :cond_1d
    const/4 v0, 0x1

    new-array v0, v0, [I

    .line 759
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$12;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;
    invoke-static {v2}, Lru/rci02/assistant/MainActivity;->access$2400(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Writer;

    move-result-object v2

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$12;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->docsDir()Ljava/io/File;
    invoke-static {v3}, Lru/rci02/assistant/MainActivity;->access$2200(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v3

    new-instance v4, Lru/rci02/assistant/MainActivity$12$1;

    invoke-direct {v4, p0}, Lru/rci02/assistant/MainActivity$12$1;-><init>(Lru/rci02/assistant/MainActivity$12;)V

    invoke-virtual {v2, v3, v1, v0, v4}, Lru/rci02/assistant/BackupZip$Writer;->addDocs(Ljava/io/File;Ljava/util/List;[ILru/rci02/assistant/BackupZip$Progress;)I

    move-result v1

    .line 760
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$12;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;
    invoke-static {v2}, Lru/rci02/assistant/MainActivity;->access$2400(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Writer;

    move-result-object v2

    invoke-virtual {v2}, Lru/rci02/assistant/BackupZip$Writer;->close()V

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$12;->this$0:Lru/rci02/assistant/MainActivity;

    const/4 v3, 0x0

    # setter for: Lru/rci02/assistant/MainActivity;->bkw:Lru/rci02/assistant/BackupZip$Writer;
    invoke-static {v2, v3}, Lru/rci02/assistant/MainActivity;->access$2402(Lru/rci02/assistant/MainActivity;Lru/rci02/assistant/BackupZip$Writer;)Lru/rci02/assistant/BackupZip$Writer;

    .line 761
    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2}, Lorg/json/JSONObject;-><init>()V

    const-string v3, "files"

    invoke-virtual {v2, v3, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v1, "missing"

    const/4 v3, 0x0

    aget v0, v0, v3

    invoke-virtual {v2, v1, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v0, "size"

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$12;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkFile:Ljava/io/File;
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$500(Lru/rci02/assistant/MainActivity;)Ljava/io/File;

    move-result-object v1

    invoke-virtual {v1}, Ljava/io/File;->length()J

    move-result-wide v4

    invoke-virtual {v2, v0, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 762
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$12;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$12;->val$reqId:Ljava/lang/String;

    invoke-virtual {v2}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v2

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    :try_end_72
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_72} :catch_73

    .line 764
    :goto_72
    return-void

    .line 763
    :catch_73
    move-exception v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$12;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkDiscard()V
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$700(Lru/rci02/assistant/MainActivity;)V

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$12;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$12;->val$reqId:Ljava/lang/String;

    const-string v3, ""

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0441\u043e\u0431\u0440\u0430\u0442\u044c \u043a\u043e\u043f\u0438\u044e: "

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

    goto :goto_72
.end method
