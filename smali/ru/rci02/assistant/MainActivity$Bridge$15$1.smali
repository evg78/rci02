.class Lru/rci02/assistant/MainActivity$Bridge$15$1;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Landroid/content/DialogInterface$OnCancelListener;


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
    .line 1288
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$Bridge$15$1;->this$2:Lru/rci02/assistant/MainActivity$Bridge$15;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public onCancel(Landroid/content/DialogInterface;)V
    .registers 6

    .prologue
    .line 1288
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$15$1;->this$2:Lru/rci02/assistant/MainActivity$Bridge$15;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge$15;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$15$1;->this$2:Lru/rci02/assistant/MainActivity$Bridge$15;

    iget-object v1, v1, Lru/rci02/assistant/MainActivity$Bridge$15;->val$reqId:Ljava/lang/String;

    const-string v2, ""

    const-string v3, "\u041e\u0442\u043c\u0435\u043d\u0435\u043d\u043e"

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method
