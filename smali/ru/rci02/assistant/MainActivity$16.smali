.class Lru/rci02/assistant/MainActivity$16;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->scanFolder(Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$reqId:Ljava/lang/String;

.field final synthetic val$treeStr:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 902
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$16;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$16;->val$treeStr:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$16;->val$reqId:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 7

    .prologue
    .line 905
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$16;->val$treeStr:Ljava/lang/String;

    invoke-static {v0}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v1

    .line 906
    new-instance v5, Lorg/json/JSONArray;

    invoke-direct {v5}, Lorg/json/JSONArray;-><init>()V

    .line 907
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$16;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-static {v1}, Landroid/provider/DocumentsContract;->getTreeDocumentId(Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v2

    const/4 v3, 0x0

    const-string v4, ""

    # invokes: Lru/rci02/assistant/MainActivity;->listDir(Landroid/net/Uri;Ljava/lang/String;ILjava/lang/String;Lorg/json/JSONArray;)V
    invoke-static/range {v0 .. v5}, Lru/rci02/assistant/MainActivity;->access$2900(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;ILjava/lang/String;Lorg/json/JSONArray;)V

    .line 908
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$16;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$16;->val$reqId:Ljava/lang/String;

    invoke-virtual {v5}, Lorg/json/JSONArray;->toString()Ljava/lang/String;

    move-result-object v2

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    :try_end_24
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_24} :catch_25

    .line 910
    :goto_24
    return-void

    .line 909
    :catch_25
    move-exception v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$16;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$16;->val$reqId:Ljava/lang/String;

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->errText(Ljava/lang/Exception;)Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$800(Ljava/lang/Exception;)Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v1, v2, v3, v0}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_24
.end method
