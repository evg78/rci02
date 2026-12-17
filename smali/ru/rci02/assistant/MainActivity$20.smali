.class Lru/rci02/assistant/MainActivity$20;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Landroid/webkit/ValueCallback;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->onBackPressed()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation

.annotation system Ldalvik/annotation/Signature;
    value = {
        "Ljava/lang/Object;",
        "Landroid/webkit/ValueCallback",
        "<",
        "Ljava/lang/String;",
        ">;"
    }
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;)V
    .registers 2

    .prologue
    .line 1408
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$20;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public bridge synthetic onReceiveValue(Ljava/lang/Object;)V
    .registers 2

    .prologue
    .line 1408
    check-cast p1, Ljava/lang/String;

    invoke-virtual {p0, p1}, Lru/rci02/assistant/MainActivity$20;->onReceiveValue(Ljava/lang/String;)V

    return-void
.end method

.method public onReceiveValue(Ljava/lang/String;)V
    .registers 4

    .prologue
    .line 1410
    const-string v0, "true"

    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_e

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$20;->this$0:Lru/rci02/assistant/MainActivity;

    const/4 v1, 0x1

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->moveTaskToBack(Z)Z

    .line 1411
    :cond_e
    return-void
.end method
