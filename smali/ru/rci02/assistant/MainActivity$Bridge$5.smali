.class Lru/rci02/assistant/MainActivity$Bridge$5;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$Bridge;->pickFiles()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$1:Lru/rci02/assistant/MainActivity$Bridge;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$Bridge;)V
    .registers 2

    .prologue
    .line 1059
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$Bridge$5;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 2

    .prologue
    .line 1059
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$5;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->startPick()V
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$3900(Lru/rci02/assistant/MainActivity;)V

    return-void
.end method
