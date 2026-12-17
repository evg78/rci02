.class Lru/rci02/assistant/BgService$1;
.super Ljava/lang/Object;
.source "BgService.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lru/rci02/assistant/BgService;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/BgService;


# direct methods
.method constructor <init>(Lru/rci02/assistant/BgService;)V
    .registers 2

    .prologue
    .line 28
    iput-object p1, p0, Lru/rci02/assistant/BgService$1;->this$0:Lru/rci02/assistant/BgService;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 3

    .prologue
    .line 28
    iget-object v0, p0, Lru/rci02/assistant/BgService$1;->this$0:Lru/rci02/assistant/BgService;

    # invokes: Lru/rci02/assistant/BgService;->release()V
    invoke-static {v0}, Lru/rci02/assistant/BgService;->access$000(Lru/rci02/assistant/BgService;)V

    :try_start_5
    iget-object v0, p0, Lru/rci02/assistant/BgService$1;->this$0:Lru/rci02/assistant/BgService;

    const/4 v1, 0x1

    invoke-virtual {v0, v1}, Lru/rci02/assistant/BgService;->stopForeground(Z)V
    :try_end_b
    .catch Ljava/lang/Throwable; {:try_start_5 .. :try_end_b} :catch_11

    :goto_b
    iget-object v0, p0, Lru/rci02/assistant/BgService$1;->this$0:Lru/rci02/assistant/BgService;

    invoke-virtual {v0}, Lru/rci02/assistant/BgService;->stopSelf()V

    return-void

    :catch_11
    move-exception v0

    goto :goto_b
.end method
