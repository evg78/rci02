.class Lru/rci02/assistant/MainActivity$10;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->ttsStop()V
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
    .line 693
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$10;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 3

    .prologue
    .line 693
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$10;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v1, ""

    # setter for: Lru/rci02/assistant/MainActivity;->ttsLastId:Ljava/lang/String;
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1902(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$10;->this$0:Lru/rci02/assistant/MainActivity;

    const/4 v1, 0x0

    # setter for: Lru/rci02/assistant/MainActivity;->ttsPendingText:Ljava/lang/String;
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1502(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$10;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1400(Lru/rci02/assistant/MainActivity;)Landroid/speech/tts/TextToSpeech;

    move-result-object v0

    if-eqz v0, :cond_1e

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$10;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1400(Lru/rci02/assistant/MainActivity;)Landroid/speech/tts/TextToSpeech;

    move-result-object v0

    invoke-virtual {v0}, Landroid/speech/tts/TextToSpeech;->stop()I
    :try_end_1e
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_1e} :catch_1f

    :cond_1e
    :goto_1e
    return-void

    :catch_1f
    move-exception v0

    goto :goto_1e
.end method
