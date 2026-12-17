.class Lru/rci02/assistant/MainActivity$9$1;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Landroid/speech/tts/TextToSpeech$OnInitListener;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$9;->run()V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$1:Lru/rci02/assistant/MainActivity$9;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$9;)V
    .registers 2

    .prologue
    .line 643
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public onInit(I)V
    .registers 6

    .prologue
    const/4 v1, 0x1

    const/4 v3, 0x0

    .line 645
    if-eqz p1, :cond_4e

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # setter for: Lru/rci02/assistant/MainActivity;->ttsFailed:Z
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1802(Lru/rci02/assistant/MainActivity;Z)Z

    :try_start_b
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1400(Lru/rci02/assistant/MainActivity;)Landroid/speech/tts/TextToSpeech;

    move-result-object v0

    if-eqz v0, :cond_20

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1400(Lru/rci02/assistant/MainActivity;)Landroid/speech/tts/TextToSpeech;

    move-result-object v0

    invoke-virtual {v0}, Landroid/speech/tts/TextToSpeech;->shutdown()V
    :try_end_20
    .catch Ljava/lang/Exception; {:try_start_b .. :try_end_20} :catch_8d

    :cond_20
    :goto_20
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # setter for: Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;
    invoke-static {v0, v3}, Lru/rci02/assistant/MainActivity;->access$1402(Lru/rci02/assistant/MainActivity;Landroid/speech/tts/TextToSpeech;)Landroid/speech/tts/TextToSpeech;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "try{window.__native.onTts(\'error\',"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, "\u0412 \u0441\u0438\u0441\u0442\u0435\u043c\u0435 \u043d\u0435\u0442 \u0441\u0438\u043d\u0442\u0435\u0437\u0430\u0442\u043e\u0440\u0430 \u0440\u0435\u0447\u0438 \u0438\u043b\u0438 \u043e\u043d \u043d\u0435 \u0437\u0430\u043f\u0443\u0441\u0442\u0438\u043b\u0441\u044f"

    # invokes: Lru/rci02/assistant/MainActivity;->q(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v2}, Lru/rci02/assistant/MainActivity;->access$1000(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, ")}catch(e){}"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    # invokes: Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V

    .line 654
    :cond_4d
    :goto_4d
    return-void

    .line 646
    :cond_4e
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # setter for: Lru/rci02/assistant/MainActivity;->ttsReady:Z
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1702(Lru/rci02/assistant/MainActivity;Z)Z

    .line 647
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->tts:Landroid/speech/tts/TextToSpeech;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1400(Lru/rci02/assistant/MainActivity;)Landroid/speech/tts/TextToSpeech;

    move-result-object v0

    new-instance v1, Lru/rci02/assistant/MainActivity$9$1$1;

    invoke-direct {v1, p0}, Lru/rci02/assistant/MainActivity$9$1$1;-><init>(Lru/rci02/assistant/MainActivity$9$1;)V

    invoke-virtual {v0, v1}, Landroid/speech/tts/TextToSpeech;->setOnUtteranceProgressListener(Landroid/speech/tts/UtteranceProgressListener;)I

    .line 652
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->ttsPendingText:Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1500(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v1, v1, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->ttsPendingLang:Ljava/lang/String;
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$1600(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;

    move-result-object v1

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v2, v2, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # setter for: Lru/rci02/assistant/MainActivity;->ttsPendingText:Ljava/lang/String;
    invoke-static {v2, v3}, Lru/rci02/assistant/MainActivity;->access$1502(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v2, v2, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # setter for: Lru/rci02/assistant/MainActivity;->ttsPendingLang:Ljava/lang/String;
    invoke-static {v2, v3}, Lru/rci02/assistant/MainActivity;->access$1602(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    .line 653
    if-eqz v0, :cond_4d

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v2, v2, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->ttsNow(Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v2, v0, v1}, Lru/rci02/assistant/MainActivity;->access$2000(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_4d

    .line 645
    :catch_8d
    move-exception v0

    goto :goto_20
.end method
