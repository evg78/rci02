.class Lru/rci02/assistant/MainActivity$Bridge$12;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$Bridge;->copyText(Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$1:Lru/rci02/assistant/MainActivity$Bridge;

.field final synthetic val$t:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;)V
    .registers 3
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 1255
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$Bridge$12;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$Bridge$12;->val$t:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 4

    .prologue
    .line 1256
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$12;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v1, "clipboard"

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/content/ClipboardManager;

    .line 1257
    if-eqz v0, :cond_19

    const-string v1, "RCi02"

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$12;->val$t:Ljava/lang/String;

    invoke-static {v1, v2}, Landroid/content/ClipData;->newPlainText(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Landroid/content/ClipData;

    move-result-object v1

    invoke-virtual {v0, v1}, Landroid/content/ClipboardManager;->setPrimaryClip(Landroid/content/ClipData;)V

    .line 1258
    :cond_19
    return-void
.end method
