.class Lru/rci02/assistant/MainActivity$Bridge$3;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$Bridge;->speechStart(Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$1:Lru/rci02/assistant/MainActivity$Bridge;

.field final synthetic val$lang:Ljava/lang/String;

.field final synthetic val$reqId:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 1055
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$Bridge$3;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$Bridge$3;->val$reqId:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$Bridge$3;->val$lang:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 4

    .prologue
    .line 1055
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$3;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$3;->val$reqId:Ljava/lang/String;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$3;->val$lang:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->startSpeech(Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2}, Lru/rci02/assistant/MainActivity;->access$3500(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method
