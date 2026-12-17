.class Lru/rci02/assistant/MainActivity$15$1;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Lru/rci02/assistant/BackupZip$Progress;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$15;->run()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$1:Lru/rci02/assistant/MainActivity$15;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$15;)V
    .registers 2

    .prologue
    .line 856
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$15$1;->this$1:Lru/rci02/assistant/MainActivity$15;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public step(Ljava/lang/String;)V
    .registers 4

    .prologue
    .line 856
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$15$1;->this$1:Lru/rci02/assistant/MainActivity$15;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$15;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$15$1;->this$1:Lru/rci02/assistant/MainActivity$15;

    iget-object v1, v1, Lru/rci02/assistant/MainActivity$15;->val$reqId:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->bkProgress(Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, p1}, Lru/rci02/assistant/MainActivity;->access$2300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method
