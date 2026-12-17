.class Lru/rci02/assistant/MainActivity$Bridge$15;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$Bridge;->allowHost(Ljava/lang/String;Ljava/lang/String;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$1:Lru/rci02/assistant/MainActivity$Bridge;

.field final synthetic val$host:Ljava/lang/String;

.field final synthetic val$reqId:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 1277
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$Bridge$15;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$Bridge$15;->val$host:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$Bridge$15;->val$reqId:Ljava/lang/String;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 5

    .prologue
    .line 1279
    :try_start_0
    new-instance v0, Landroid/app/AlertDialog$Builder;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$15;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v1, v1, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-direct {v0, v1}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;)V

    const-string v1, "\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044c \u043e\u0431\u043c\u0435\u043d \u0441 \u0441\u0435\u0440\u0432\u0435\u0440\u043e\u043c?"

    .line 1280
    invoke-virtual {v0, v1}, Landroid/app/AlertDialog$Builder;->setTitle(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object v1

    .line 1281
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$15;->val$host:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->isLoopback(Ljava/lang/String;)Z
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$3000(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_59

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "\u0421\u0435\u0440\u0432\u0435\u0440: "

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$15;->val$host:Ljava/lang/String;

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v2, " (\u043f\u0440\u043e\u0433\u0440\u0430\u043c\u043c\u0430 \u043d\u0430 \u044d\u0442\u043e\u043c \u0436\u0435 \u0442\u0435\u043b\u0435\u0444\u043e\u043d\u0435, \u043d\u0430\u043f\u0440\u0438\u043c\u0435\u0440 Ollama)\n\n\u0417\u0430\u043f\u0440\u043e\u0441\u044b \u043f\u043e\u0439\u0434\u0443\u0442 \u043f\u043e http, \u043d\u043e \u043d\u0435 \u043f\u043e\u043a\u0438\u043d\u0443\u0442 \u0442\u0435\u043b\u0435\u0444\u043e\u043d. \u041f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0439\u0442\u0435, \u0442\u043e\u043b\u044c\u043a\u043e \u0435\u0441\u043b\u0438 \u044d\u0442\u0443 \u043f\u0440\u043e\u0433\u0440\u0430\u043c\u043c\u0443 \u0437\u0430\u043f\u0443\u0441\u0442\u0438\u043b\u0438 \u0432\u044b."

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    :goto_32
    invoke-virtual {v1, v0}, Landroid/app/AlertDialog$Builder;->setMessage(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    const-string v1, "\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044c"

    new-instance v2, Lru/rci02/assistant/MainActivity$Bridge$15$3;

    invoke-direct {v2, p0}, Lru/rci02/assistant/MainActivity$Bridge$15$3;-><init>(Lru/rci02/assistant/MainActivity$Bridge$15;)V

    .line 1282
    invoke-virtual {v0, v1, v2}, Landroid/app/AlertDialog$Builder;->setPositiveButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    const-string v1, "\u041e\u0442\u043c\u0435\u043d\u0430"

    new-instance v2, Lru/rci02/assistant/MainActivity$Bridge$15$2;

    invoke-direct {v2, p0}, Lru/rci02/assistant/MainActivity$Bridge$15$2;-><init>(Lru/rci02/assistant/MainActivity$Bridge$15;)V

    .line 1287
    invoke-virtual {v0, v1, v2}, Landroid/app/AlertDialog$Builder;->setNegativeButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$15$1;

    invoke-direct {v1, p0}, Lru/rci02/assistant/MainActivity$Bridge$15$1;-><init>(Lru/rci02/assistant/MainActivity$Bridge$15;)V

    .line 1288
    invoke-virtual {v0, v1}, Landroid/app/AlertDialog$Builder;->setOnCancelListener(Landroid/content/DialogInterface$OnCancelListener;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    .line 1289
    invoke-virtual {v0}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    .line 1291
    :goto_58
    return-void

    .line 1281
    :cond_59
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "\u0421\u0435\u0440\u0432\u0435\u0440: "

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$15;->val$host:Ljava/lang/String;

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v2, "\n\n\u041d\u0430 \u043d\u0435\u0433\u043e \u0431\u0443\u0434\u0443\u0442 \u043e\u0442\u043f\u0440\u0430\u0432\u043b\u044f\u0442\u044c\u0441\u044f \u0432\u0430\u0448 \u043a\u043b\u044e\u0447 API, \u0432\u043e\u043f\u0440\u043e\u0441\u044b \u0438 \u0442\u0435\u043a\u0441\u0442\u044b \u0441\u0442\u0440\u0430\u043d\u0438\u0446 \u0434\u043e\u043a\u0443\u043c\u0435\u043d\u0442\u043e\u0432. \u041f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0439\u0442\u0435 \u0442\u043e\u043b\u044c\u043a\u043e \u0441\u0435\u0440\u0432\u0435\u0440, \u043a\u043e\u0442\u043e\u0440\u043e\u043c\u0443 \u0434\u043e\u0432\u0435\u0440\u044f\u0435\u0442\u0435."

    invoke-virtual {v0, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    :try_end_73
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_73} :catch_75

    move-result-object v0

    goto :goto_32

    .line 1290
    :catch_75
    move-exception v0

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$15;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$15;->val$reqId:Ljava/lang/String;

    const-string v2, ""

    const-string v3, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043f\u043e\u043a\u0430\u0437\u0430\u0442\u044c \u043e\u043a\u043d\u043e \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043d\u0438\u044f"

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, v1, v2, v3}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_58
.end method
