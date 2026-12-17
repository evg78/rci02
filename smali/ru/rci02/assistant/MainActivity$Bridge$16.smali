.class Lru/rci02/assistant/MainActivity$Bridge$16;
.super Ljava/lang/Object;
.source "MainActivity.java"

# interfaces
.implements Ljava/lang/Runnable;


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$Bridge;->shareFile(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$1:Lru/rci02/assistant/MainActivity$Bridge;

.field public mime:Ljava/lang/String;

.field final synthetic val$latch:Ljava/util/concurrent/CountDownLatch;

.field final synthetic val$pkg:Ljava/lang/String;

.field final synthetic val$res:[Ljava/lang/String;

.field final synthetic val$text:Ljava/lang/String;

.field final synthetic val$uris:Ljava/util/ArrayList;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/util/ArrayList;Ljava/lang/String;[Ljava/lang/String;Ljava/util/concurrent/CountDownLatch;)V
    .registers 7
    .annotation system Ldalvik/annotation/Signature;
        value = {
            "()V"
        }
    .end annotation

    .prologue
    .line 1122
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$pkg:Ljava/lang/String;

    iput-object p3, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$uris:Ljava/util/ArrayList;

    iput-object p4, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$text:Ljava/lang/String;

    iput-object p5, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$res:[Ljava/lang/String;

    iput-object p6, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$latch:Ljava/util/concurrent/CountDownLatch;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public run()V
    .registers 8

    .prologue
    const/4 v1, 0x1

    const/4 v0, 0x0

    .line 1125
    :try_start_2
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$pkg:Ljava/lang/String;

    if-eqz v2, :cond_8b

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$pkg:Ljava/lang/String;

    invoke-virtual {v2}, Ljava/lang/String;->length()I

    move-result v2

    if-lez v2, :cond_8b

    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v2, v2, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    iget-object v3, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$pkg:Ljava/lang/String;

    # invokes: Lru/rci02/assistant/MainActivity;->installed(Ljava/lang/String;)Z
    invoke-static {v2, v3}, Lru/rci02/assistant/MainActivity;->access$5000(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_8b

    move v2, v1

    .line 1126
    :goto_1b
    new-instance v3, Landroid/content/Intent;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$uris:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v0

    if-ne v0, v1, :cond_8d

    const-string v0, "android.intent.action.SEND"

    :goto_27
    invoke-direct {v3, v0}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 1127
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->mime:Ljava/lang/String;

    invoke-virtual {v3, v0}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 1128
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$text:Ljava/lang/String;

    if-eqz v0, :cond_42

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$text:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    if-lez v0, :cond_42

    const-string v0, "android.intent.extra.TEXT"

    iget-object v4, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$text:Ljava/lang/String;

    invoke-virtual {v3, v0, v4}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 1129
    :cond_42
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$uris:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v0

    if-ne v0, v1, :cond_90

    const-string v4, "android.intent.extra.STREAM"

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$uris:Ljava/util/ArrayList;

    const/4 v5, 0x0

    invoke-virtual {v0, v5}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/os/Parcelable;

    invoke-virtual {v3, v4, v0}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    .line 1130
    :goto_58
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v4

    const-string v5, "pages"

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$uris:Ljava/util/ArrayList;

    const/4 v6, 0x0

    invoke-virtual {v0, v6}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/net/Uri;

    invoke-static {v4, v5, v0}, Landroid/content/ClipData;->newUri(Landroid/content/ContentResolver;Ljava/lang/CharSequence;Landroid/net/Uri;)Landroid/content/ClipData;

    move-result-object v4

    .line 1131
    :goto_6f
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$uris:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v0

    if-ge v1, v0, :cond_bb

    new-instance v5, Landroid/content/ClipData$Item;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$uris:Ljava/util/ArrayList;

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/net/Uri;

    invoke-direct {v5, v0}, Landroid/content/ClipData$Item;-><init>(Landroid/net/Uri;)V

    invoke-virtual {v4, v5}, Landroid/content/ClipData;->addItem(Landroid/content/ClipData$Item;)V

    add-int/lit8 v0, v1, 0x1

    move v1, v0

    goto :goto_6f

    :cond_8b
    move v2, v0

    .line 1125
    goto :goto_1b

    .line 1126
    :cond_8d
    const-string v0, "android.intent.action.SEND_MULTIPLE"

    goto :goto_27

    .line 1129
    :cond_90
    const-string v0, "android.intent.extra.STREAM"

    iget-object v4, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$uris:Ljava/util/ArrayList;

    invoke-virtual {v3, v0, v4}, Landroid/content/Intent;->putParcelableArrayListExtra(Ljava/lang/String;Ljava/util/ArrayList;)Landroid/content/Intent;
    :try_end_97
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_97} :catch_98
    .catchall {:try_start_2 .. :try_end_97} :catchall_fd

    goto :goto_58

    .line 1138
    :catch_98
    move-exception v0

    :try_start_99
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$res:[Ljava/lang/String;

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
    :try_end_b5
    .catchall {:try_start_99 .. :try_end_b5} :catchall_fd

    .line 1139
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$latch:Ljava/util/concurrent/CountDownLatch;

    invoke-virtual {v0}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    .line 1140
    :goto_ba
    return-void

    .line 1132
    :cond_bb
    :try_start_bb
    invoke-virtual {v3, v4}, Landroid/content/Intent;->setClipData(Landroid/content/ClipData;)V

    .line 1133
    const/4 v0, 0x1

    invoke-virtual {v3, v0}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;
    :try_end_c2
    .catch Ljava/lang/Exception; {:try_start_bb .. :try_end_c2} :catch_98
    .catchall {:try_start_bb .. :try_end_c2} :catchall_fd

    .line 1134
    if-eqz v2, :cond_e3

    .line 1135
    :try_start_c4
    new-instance v0, Landroid/content/Intent;

    invoke-direct {v0, v3}, Landroid/content/Intent;-><init>(Landroid/content/Intent;)V

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$pkg:Ljava/lang/String;

    invoke-virtual {v0, v1}, Landroid/content/Intent;->setPackage(Ljava/lang/String;)Landroid/content/Intent;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v1, v1, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v1, v0}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$res:[Ljava/lang/String;

    const/4 v1, 0x0

    const-string v2, "app"

    aput-object v2, v0, v1
    :try_end_dc
    .catch Ljava/lang/Exception; {:try_start_c4 .. :try_end_dc} :catch_e2
    .catchall {:try_start_c4 .. :try_end_dc} :catchall_fd

    .line 1139
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$latch:Ljava/util/concurrent/CountDownLatch;

    invoke-virtual {v0}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    goto :goto_ba

    .line 1135
    :catch_e2
    move-exception v0

    .line 1137
    :cond_e3
    :try_start_e3
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->this$1:Lru/rci02/assistant/MainActivity$Bridge;

    iget-object v0, v0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v1, "\u041e\u0442\u043f\u0440\u0430\u0432\u0438\u0442\u044c \u0437\u0430\u043f\u0440\u043e\u0441 \u0438 \u0441\u0442\u0440\u0430\u043d\u0438\u0446\u044b \u0432 \u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u0435 \u0418\u0418"

    invoke-static {v3, v1}, Landroid/content/Intent;->createChooser(Landroid/content/Intent;Ljava/lang/CharSequence;)Landroid/content/Intent;

    move-result-object v1

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$res:[Ljava/lang/String;

    const/4 v1, 0x0

    const-string v2, "chooser"

    aput-object v2, v0, v1
    :try_end_f7
    .catch Ljava/lang/Exception; {:try_start_e3 .. :try_end_f7} :catch_98
    .catchall {:try_start_e3 .. :try_end_f7} :catchall_fd

    .line 1139
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$latch:Ljava/util/concurrent/CountDownLatch;

    invoke-virtual {v0}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    goto :goto_ba

    :catchall_fd
    move-exception v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge$16;->val$latch:Ljava/util/concurrent/CountDownLatch;

    invoke-virtual {v1}, Ljava/util/concurrent/CountDownLatch;->countDown()V

    throw v0
.end method
