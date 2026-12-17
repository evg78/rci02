.class Lru/rci02/assistant/MainActivity$19;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->bgBegin(Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;)V
    .registers 2

    .prologue
    .line 1331
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$19;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 5

    .prologue
    .line 1332
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$19;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v1, "android.permission.POST_NOTIFICATIONS"

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->checkSelfPermission(Ljava/lang/String;)I

    move-result v0

    if-eqz v0, :cond_19

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$19;->this$0:Lru/rci02/assistant/MainActivity;

    const/4 v1, 0x1

    new-array v1, v1, [Ljava/lang/String;

    const/4 v2, 0x0

    const-string v3, "android.permission.POST_NOTIFICATIONS"

    aput-object v3, v1, v2

    const/16 v2, 0x4d

    invoke-virtual {v0, v1, v2}, Lru/rci02/assistant/MainActivity;->requestPermissions([Ljava/lang/String;I)V
    :try_end_19
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_19} :catch_1a

    .line 1333
    :cond_19
    :goto_19
    return-void

    .line 1332
    :catch_1a
    move-exception v0

    goto :goto_19
.end method
