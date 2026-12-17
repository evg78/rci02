.class Lru/rci02/assistant/MainActivity$17;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->importFolderFile(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$existingId:Ljava/lang/String;

.field final synthetic val$key:Ljava/lang/String;

.field final synthetic val$reqId:Ljava/lang/String;

.field final synthetic val$treeStr:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 6
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 915
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$17;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$17;->val$key:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$17;->val$treeStr:Ljava/lang/String;

    iput-object p4, p0, Lru/rci02/assistant/MainActivity$17;->val$existingId:Ljava/lang/String;

    iput-object p5, p0, Lru/rci02/assistant/MainActivity$17;->val$reqId:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 5

    .prologue
    .line 917
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$17;->val$key:Ljava/lang/String;

    .line 919
    :try_start_2
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$17;->val$treeStr:Ljava/lang/String;

    invoke-static {v0}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$17;->val$key:Ljava/lang/String;

    invoke-static {v0, v1}, Landroid/provider/DocumentsContract;->buildDocumentUriUsingTree(Landroid/net/Uri;Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v1

    .line 920
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$17;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->displayName(Landroid/net/Uri;)Ljava/lang/String;
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$400(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v2

    .line 921
    iget-object v3, p0, Lru/rci02/assistant/MainActivity$17;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$17;->val$existingId:Ljava/lang/String;

    if-eqz v0, :cond_22

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$17;->val$existingId:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    if-nez v0, :cond_35

    :cond_22
    const/4 v0, 0x0

    :goto_23
    # invokes: Lru/rci02/assistant/MainActivity;->importUri(Landroid/net/Uri;Ljava/lang/String;Ljava/lang/String;)Lorg/json/JSONObject;
    invoke-static {v3, v1, v2, v0}, Lru/rci02/assistant/MainActivity;->access$900(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    .line 922
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$17;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$17;->val$reqId:Ljava/lang/String;

    invoke-virtual {v0}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v1, v2, v0, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 924
    :goto_34
    return-void

    .line 921
    :cond_35
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$17;->val$existingId:Ljava/lang/String;
    :try_end_37
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_37} :catch_38

    goto :goto_23

    .line 923
    :catch_38
    move-exception v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$17;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$17;->val$reqId:Ljava/lang/String;

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->errText(Ljava/lang/Exception;)Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$800(Ljava/lang/Exception;)Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v1, v2, v3, v0}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_34
.end method
