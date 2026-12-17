.class Lru/rci02/assistant/MainActivity$Bridge$9;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$Bridge;->shareToApp(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$1:Lru/rci02/assistant/MainActivity$Bridge;

.field final synthetic val$latch:Ljava/util/concurrent/CountDownLatch;

.field final synthetic val$pkg:Ljava/lang/String;

.field final synthetic val$res:[Ljava/lang/String;

.field final synthetic val$text:Ljava/lang/String;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/util/concurrent/CountDownLatch;)V
    .registers 6
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 1080
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$pkg:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$text:Ljava/lang/String;

    iput-object p4, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$res:[Ljava/lang/String;

    iput-object p5, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$latch:Ljava/util/concurrent/CountDownLatch;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 6

    .prologue
    const/4 v0, 0x0

    .line 1083
    :try_start_1
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$pkg:Ljava/lang/String;

    if-eqz v1, :cond_1a

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$pkg:Ljava/lang/String;

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v1

    if-lez v1, :cond_1a

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v1, v1, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$pkg:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->installed(Ljava/lang/String;)Z
    invoke-static {v1, v2}, Lru/rci02/assistant/MainActivity;->access$5000(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_1a

    const/4 v0, 0x1

    .line 1084
    :cond_1a
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$text:Ljava/lang/String;

    if-eqz v1, :cond_26

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$text:Ljava/lang/String;

    invoke-virtual {v1}, Ljava/lang/String;->length()I

    move-result v1

    if-nez v1, :cond_79

    .line 1085
    :cond_26
    if-eqz v0, :cond_45

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$pkg:Ljava/lang/String;

    invoke-virtual {v0, v1}, Landroid/content/pm/PackageManager;->getLaunchIntentForPackage(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v0

    .line 1086
    :goto_36
    if-nez v0, :cond_47

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$res:[Ljava/lang/String;

    const/4 v1, 0x0

    const-string v2, "none"

    aput-object v2, v0, v1
    :try_end_3f
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_3f} :catch_56
    .catchall {:try_start_1 .. :try_end_3f} :catchall_db

    .line 1099
    :goto_3f
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$latch:Ljava/util/concurrent/CountDownLatch;

    invoke-virtual {v0}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    .line 1100
    :goto_44
    return-void

    .line 1085
    :cond_45
    const/4 v0, 0x0

    goto :goto_36

    .line 1087
    :cond_47
    :try_start_47
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v1, v1, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v1, v0}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$res:[Ljava/lang/String;

    const/4 v1, 0x0

    const-string v2, "launch"

    aput-object v2, v0, v1
    :try_end_55
    .catch Ljava/lang/Exception; {:try_start_47 .. :try_end_55} :catch_56
    .catchall {:try_start_47 .. :try_end_55} :catchall_db

    goto :goto_3f

    .line 1098
    :catch_56
    move-exception v0

    :try_start_57
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$res:[Ljava/lang/String;

    const/4 v2, 0x0

    new-instance v3, Ljava/lang/StringBuilder;

    invoke-direct {v3}, Ljava/lang/StringBuilder;-><init>()V

    const-string v4, "fail:"

    invoke-virtual {v3, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v3

    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v3, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    aput-object v0, v1, v2
    :try_end_73
    .catchall {:try_start_57 .. :try_end_73} :catchall_db

    .line 1099
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$latch:Ljava/util/concurrent/CountDownLatch;

    invoke-virtual {v0}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    goto :goto_44

    .line 1090
    :cond_79
    if-eqz v0, :cond_a8

    .line 1092
    :try_start_7b
    new-instance v1, Landroid/content/Intent;

    const-string v2, "android.intent.action.SEND"

    invoke-direct {v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v2, "text/plain"

    invoke-virtual {v1, v2}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const-string v2, "android.intent.extra.TEXT"

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$text:Ljava/lang/String;

    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$pkg:Ljava/lang/String;

    invoke-virtual {v1, v2}, Landroid/content/Intent;->setPackage(Ljava/lang/String;)Landroid/content/Intent;

    .line 1093
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v2, v2, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v2, v1}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$res:[Ljava/lang/String;

    const/4 v2, 0x0

    const-string v3, "app"

    aput-object v3, v1, v2
    :try_end_a1
    .catch Ljava/lang/Exception; {:try_start_7b .. :try_end_a1} :catch_a7
    .catchall {:try_start_7b .. :try_end_a1} :catchall_db

    .line 1099
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$latch:Ljava/util/concurrent/CountDownLatch;

    invoke-virtual {v0}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    goto :goto_44

    .line 1094
    :catch_a7
    move-exception v1

    .line 1096
    :cond_a8
    :try_start_a8
    new-instance v1, Landroid/content/Intent;

    const-string v2, "android.intent.action.SEND"

    invoke-direct {v1, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v2, "text/plain"

    invoke-virtual {v1, v2}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    const-string v2, "android.intent.extra.TEXT"

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$text:Ljava/lang/String;

    invoke-virtual {v1, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 1097
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v2, v2, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v3, "\u041e\u0442\u043f\u0440\u0430\u0432\u0438\u0442\u044c \u0437\u0430\u043f\u0440\u043e\u0441 \u0432 \u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u0435 \u0418\u0418"

    invoke-static {v1, v3}, Landroid/content/Intent;->createChooser(Landroid/content/Intent;Ljava/lang/CharSequence;)Landroid/content/Intent;

    move-result-object v1

    invoke-virtual {v2, v1}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$res:[Ljava/lang/String;

    const/4 v2, 0x0

    if-eqz v0, :cond_d8

    const-string v0, "chooser"

    :goto_cf
    aput-object v0, v1, v2
    :try_end_d1
    .catch Ljava/lang/Exception; {:try_start_a8 .. :try_end_d1} :catch_56
    .catchall {:try_start_a8 .. :try_end_d1} :catchall_db

    .line 1099
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$latch:Ljava/util/concurrent/CountDownLatch;

    invoke-virtual {v0}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    goto/16 :goto_44

    .line 1097
    :cond_d8
    :try_start_d8
    const-string v0, "chooser"
    :try_end_da
    .catch Ljava/lang/Exception; {:try_start_d8 .. :try_end_da} :catch_56
    .catchall {:try_start_d8 .. :try_end_da} :catchall_db

    goto :goto_cf

    .line 1099
    :catchall_db
    move-exception v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$9;->val$latch:Ljava/util/concurrent/CountDownLatch;

    invoke-virtual {v1}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    throw v0
.end method
