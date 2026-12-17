.class Lru/rci02/assistant/MainActivity$9$1$1;
.super Landroid/speech/tts/UtteranceProgressListener;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$9$1;->onInit(I)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$2:Lru/rci02/assistant/MainActivity$9$1;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$9$1;)V
    .registers 2

    .prologue
    .line 647
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$9$1$1;->this$2:Lru/rci02/assistant/MainActivity$9$1;

    invoke-direct {p0}, Landroid/speech/tts/UtteranceProgressListener;-><init>()V

    return-void
.end method


# virtual methods
.method public onDone(Ljava/lang/String;)V
    .registers 4

    .prologue
    .line 649
    if-eqz p1, :cond_1d

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9$1$1;->this$2:Lru/rci02/assistant/MainActivity$9$1;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->ttsLastId:Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$1900(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_1d

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9$1$1;->this$2:Lru/rci02/assistant/MainActivity$9$1;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v1, "try{window.__native.onTts(\'done\',\'\')}catch(e){}"

    # invokes: Lru/rci02/assistant/MainActivity;->js(Ljava/lang/String;)V
    invoke-static {v0, v1}, Lru/rci02/assistant/MainActivity;->access$1100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V

    :cond_1d
    return-void
.end method

.method public onError(Ljava/lang/String;)V
    .registers 5

    .prologue
    .line 650
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$9$1$1;->this$2:Lru/rci02/assistant/MainActivity$9$1;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9$1;->this$1:Lru/rci02/assistant/MainActivity$9;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$9;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "try{window.__native.onTts(\'error\',"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    const-string v2, "\u041e\u0448\u0438\u0431\u043a\u0430 \u0441\u0438\u043d\u0442\u0435\u0437\u0430\u0442\u043e\u0440\u0430 \u0440\u0435\u0447\u0438"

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

    return-void
.end method

.method public onStart(Ljava/lang/String;)V
    .registers 2

    .prologue
    .line 648
    return-void
.end method
