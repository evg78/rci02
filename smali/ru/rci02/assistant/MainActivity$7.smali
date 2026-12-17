.class Lru/rci02/assistant/MainActivity$7;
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

.field final synthetic val$uris:Ljava/util/ArrayList;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Ljava/util/ArrayList;)V
    .registers 3
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 466
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$7;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$7;->val$uris:Ljava/util/ArrayList;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 7

    .prologue
    .line 468
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$7;->val$uris:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_6
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_7c

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/net/Uri;

    .line 469
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$7;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->displayName(Landroid/net/Uri;)Ljava/lang/String;
    invoke-static {v2, v0}, Lru/rci02/assistant/MainActivity;->access$400(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;)Ljava/lang/String;

    move-result-object v2

    .line 471
    :try_start_18
    iget-object v3, p0, Lru/rci02/assistant/MainActivity$7;->this$0:Lru/rci02/assistant/MainActivity;

    const/4 v4, 0x0

    # invokes: Lru/rci02/assistant/MainActivity;->importUri(Landroid/net/Uri;Ljava/lang/String;Ljava/lang/String;)Lorg/json/JSONObject;
    invoke-static {v3, v0, v2, v4}, Lru/rci02/assistant/MainActivity;->access$900(Lru/rci02/assistant/MainActivity;Landroid/net/Uri;Ljava/lang/String;Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v0

    .line 472
    iget-object v3, p0, Lru/rci02/assistant/MainActivity$7;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "window.__native.onPickFile("

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v0}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v4, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v4, ")"

    invoke-virtual {v0, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    invoke-static {v3, v0}, Lru/rci02/assistant/MainActivity;->access$1100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V
    :try_end_45
    .catch Ljava/lang/Exception; {:try_start_18 .. :try_end_45} :catch_46

    goto :goto_6

    .line 473
    :catch_46
    move-exception v0

    .line 474
    iget-object v3, p0, Lru/rci02/assistant/MainActivity$7;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "window.__native.onPickFail("

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v2}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    const-string v4, ","

    invoke-virtual {v2, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    # invokes: Lru/rci02/assistant/MainActivity;->errText(Ljava/lang/Exception;)Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$800(Ljava/lang/Exception;)Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v2, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v2, ")"

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    # invokes: Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    invoke-static {v3, v0}, Lru/rci02/assistant/MainActivity;->access$1100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V

    goto :goto_6

    .line 477
    :cond_7c
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$7;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v1, "window.__native.onPickDone()"

    # invokes: Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V

    .line 478
    return-void
.end method
