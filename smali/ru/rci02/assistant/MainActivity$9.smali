.class Lru/rci02/assistant/MainActivity$9;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity;->ttsSpeak(Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;

.field final synthetic val$lang:Ljava/lang/String;

.field final synthetic val$text:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 639
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$9;->val$text:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$9;->val$lang:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 5

    .prologue
    const/4 v2, 0x0

    .line 641
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1400(Lru/rci02/assistant/MainActivity;)Landroid/speech/tts/TextToSpeech;

    move-result-object v0

    if-nez v0, :cond_33

    .line 642
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$9;->val$text:Ljava/lang/String;

    # setter for: Lru/rci02/assistant/MainActivity;->ttsPendingText:Ljava/lang/String;
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1502(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$9;->val$lang:Ljava/lang/String;

    # setter for: Lru/rci02/assistant/MainActivity;->ttsPendingLang:Ljava/lang/String;
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1602(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # setter for: Lru/rci02/assistant/MainActivity;->ttsReady:Z
    invoke-static {v0, v2}, Lru/rci02/assistant/MainActivity;->access$1702(Lru/rci02/assistant/MainActivity;Z)Z

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # setter for: Lru/rci02/assistant/MainActivity;->ttsFailed:Z
    invoke-static {v0, v2}, Lru/rci02/assistant/MainActivity;->access$1802(Lru/rci02/assistant/MainActivity;Z)Z

    .line 643
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Landroid/speech/tts/TextToSpeech;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v3, Lru/rci02/assistant/MainActivity$9$1;

    invoke-direct {v3, p0}, Lru/rci02/assistant/MainActivity$9$1;-><init>(Lru/rci02/assistant/MainActivity$9;)V

    invoke-direct {v1, v2, v3}, Landroid/speech/tts/TextToSpeech;-><init>(Landroid/content/Context;Landroid/speech/tts/TextToSpeech$OnInitListener;)V

    # setter for: Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1402(Lru/rci02/assistant/MainActivity;Landroid/speech/tts/TextToSpeech;)Landroid/speech/tts/TextToSpeech;

    .line 658
    :goto_32
    return-void

    .line 656
    :cond_33
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->ttsReady:Z
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1700(Lru/rci02/assistant/MainActivity;)Z

    move-result v0

    if-eqz v0, :cond_45

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$9;->val$text:Ljava/lang/String;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$9;->val$lang:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->ttsNow(Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2}, Lru/rci02/assistant/MainActivity;->access$2000(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_32

    .line 657
    :cond_45
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$9;->val$text:Ljava/lang/String;

    # setter for: Lru/rci02/assistant/MainActivity;->ttsPendingText:Ljava/lang/String;
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1502(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$9;->val$lang:Ljava/lang/String;

    # setter for: Lru/rci02/assistant/MainActivity;->ttsPendingLang:Ljava/lang/String;
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1602(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    goto :goto_32
.end method
