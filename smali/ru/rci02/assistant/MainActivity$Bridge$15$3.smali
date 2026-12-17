.class Lru/rci02/assistant/MainActivity$Bridge$15$3;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Landroid/content/DialogInterface$OnClickListener;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$Bridge$15;->run()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$2:Lru/rci02/assistant/MainActivity$Bridge$15;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$Bridge$15;)V
    .registers 2

    .prologue
    .line 1282
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$Bridge$15$3;->this$2:Lru/rci02/assistant/MainActivity$Bridge$15;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public onClick(Landroid/content/DialogInterface;I)V
    .registers 7

    .prologue
    .line 1283
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$15$3;->this$2:Lru/rci02/assistant/MainActivity$Bridge$15;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge$15;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->customHosts()Ljava/util/Set;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$6000(Lru/rci02/assistant/MainActivity;)Ljava/util/Set;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$15$3;->this$2:Lru/rci02/assistant/MainActivity$Bridge$15;

    iget-object v1, v1, Lru/rci02/assistant/MainActivity$Bridge$15;->val$host:Ljava/lang/String;

    invoke-interface {v0, v1}, Ljava/util/Set;->add(Ljava/lang/Object;)Z

    .line 1284
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$15$3;->this$2:Lru/rci02/assistant/MainActivity$Bridge$15;

    iget-object v1, v1, Lru/rci02/assistant/MainActivity$Bridge$15;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v1, v1, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v2, "rci02_prefs"

    const/4 v3, 0x0

    invoke-virtual {v1, v2, v3}, Lru/rci02/assistant/MainActivity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v1

    invoke-interface {v1}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v1

    const-string v2, "customHosts"

    invoke-interface {v1, v2, v0}, Landroid/content/SharedPreferences$Editor;->putStringSet(Ljava/lang/String;Ljava/util/Set;)Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences$Editor;->commit()Z

    .line 1285
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$15$3;->this$2:Lru/rci02/assistant/MainActivity$Bridge$15;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge$15;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$15$3;->this$2:Lru/rci02/assistant/MainActivity$Bridge$15;

    iget-object v1, v1, Lru/rci02/assistant/MainActivity$Bridge$15;->val$reqId:Ljava/lang/String;

    const-string v2, "{\"ok\":true}"

    const-string v3, ""

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 1286
    return-void
.end method
