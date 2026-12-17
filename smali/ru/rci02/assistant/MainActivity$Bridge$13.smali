.class Lru/rci02/assistant/MainActivity$Bridge$13;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$Bridge;->toast(Ljava/lang/String;)V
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
    .line 1262
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$Bridge$13;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$Bridge$13;->val$t:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 4

    .prologue
    .line 1262
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$13;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$13;->val$t:Ljava/lang/String;

    const/4 v2, 0x0

    invoke-static {v0, v1, v2}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object v0

    invoke-virtual {v0}, Landroid/widget/Toast;->show()V

    return-void
.end method
