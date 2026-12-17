.class Lru/rci02/assistant/MainActivity$Bridge$6;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$Bridge;->saveFileAs(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$1:Lru/rci02/assistant/MainActivity$Bridge;

.field final synthetic val$b64:Ljava/lang/String;

.field final synthetic val$mime:Ljava/lang/String;

.field final synthetic val$name:Ljava/lang/String;

.field final synthetic val$reqId:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 6
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 1061
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$Bridge$6;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$Bridge$6;->val$reqId:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$Bridge$6;->val$name:Ljava/lang/String;

    iput-object p4, p0, Lru/rci02/assistant/MainActivity$Bridge$6;->val$mime:Ljava/lang/String;

    iput-object p5, p0, Lru/rci02/assistant/MainActivity$Bridge$6;->val$b64:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 6

    .prologue
    .line 1061
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$6;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$6;->val$reqId:Ljava/lang/String;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$6;->val$name:Ljava/lang/String;

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$Bridge$6;->val$mime:Ljava/lang/String;

    iget-object v4, p0, Lru/rci02/assistant/MainActivity$Bridge$6;->val$b64:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->saveFileAs(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2, v3, v4}, Lru/rci02/assistant/MainActivity;->access$4100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method
