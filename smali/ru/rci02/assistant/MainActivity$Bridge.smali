.class final Lru/rci02/assistant/MainActivity$Bridge;
.super Ljava/lang/Object;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lru/rci02/assistant/MainActivity;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x12
    name = "Bridge"
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity;


# direct methods
.method private constructor <init>(Lru/rci02/assistant/MainActivity;)V
    .registers 2

    .prologue
    .line 1052
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method

.method synthetic constructor <init>(Lru/rci02/assistant/MainActivity;Lru/rci02/assistant/MainActivity$1;)V
    .registers 3

    .prologue
    .line 1052
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity$Bridge;-><init>(Lru/rci02/assistant/MainActivity;)V

    return-void
.end method


# virtual methods
.method public allowHost(Ljava/lang/String;Ljava/lang/String;)V
    .registers 6
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1274
    if-nez p2, :cond_14

    const-string v0, ""

    .line 1275
    :goto_4
    # invokes: Lru/rci02/assistant/MainActivity;->customHostValid(Ljava/lang/String;)Z
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$5900(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_1d

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v1, ""

    const-string v2, "\u0410\u0434\u0440\u0435\u0441 \u043d\u0435 \u043f\u043e\u0434\u0445\u043e\u0434\u0438\u0442: \u043d\u0443\u0436\u0435\u043d \u0434\u043e\u043c\u0435\u043d \u0432\u0438\u0434\u0430 api.example.com (IP-\u0430\u0434\u0440\u0435\u0441\u0430 \u0438 \u043b\u043e\u043a\u0430\u043b\u044c\u043d\u044b\u0435 \u0438\u043c\u0435\u043d\u0430 \u043d\u0435 \u043f\u0440\u0438\u043d\u0438\u043c\u0430\u044e\u0442\u0441\u044f; \u0438\u0441\u043a\u043b\u044e\u0447\u0435\u043d\u0438\u0435 \u2014 127.0.0.1 \u0438 localhost, \u0441\u0435\u0440\u0432\u0435\u0440 \u043d\u0430 \u044d\u0442\u043e\u043c \u0442\u0435\u043b\u0435\u0444\u043e\u043d\u0435)."

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, p1, v1, v2}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    .line 1292
    :goto_13
    return-void

    .line 1274
    :cond_14
    invoke-virtual {p2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v0

    goto :goto_4

    .line 1276
    :cond_1d
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->hostAllowed(Ljava/lang/String;)Z
    invoke-static {v1, v0}, Lru/rci02/assistant/MainActivity;->access$3100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_2f

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v1, "{\"ok\":true}"

    const-string v2, ""

    # invokes: Lru/rci02/assistant/MainActivity;->result(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, p1, v1, v2}, Lru/rci02/assistant/MainActivity;->access$300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    goto :goto_13

    .line 1277
    :cond_2f
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v2, Lru/rci02/assistant/MainActivity$Bridge$15;

    invoke-direct {v2, p0, v0, p1}, Lru/rci02/assistant/MainActivity$Bridge$15;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v1, v2}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    goto :goto_13
.end method

.method public backupBegin()Ljava/lang/String;
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1063
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkBegin()Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$4200(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public backupCloseIn()V
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1075
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkCloseIn()V
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$2500(Lru/rci02/assistant/MainActivity;)V

    return-void
.end method

.method public backupDiscard()V
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1069
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkDiscard()V
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$700(Lru/rci02/assistant/MainActivity;)V

    return-void
.end method

.method public backupEntry(Ljava/lang/String;)Ljava/lang/String;
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1064
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkEntry(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v0, p1}, Lru/rci02/assistant/MainActivity;->access$4300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public backupExtract(Ljava/lang/String;Z)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1074
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkExtract(Ljava/lang/String;Z)V
    invoke-static {v0, p1, p2}, Lru/rci02/assistant/MainActivity;->access$4900(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Z)V

    return-void
.end method

.method public backupFinish(Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1066
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkFinish(Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, p1, p2}, Lru/rci02/assistant/MainActivity;->access$4500(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public backupOpen(Ljava/lang/String;)Z
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    const/4 v0, 0x0

    .line 1071
    :try_start_1
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$2800(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Reader_;

    move-result-object v1

    if-eqz v1, :cond_16

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;
    invoke-static {v1}, Lru/rci02/assistant/MainActivity;->access$2800(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Reader_;

    move-result-object v1

    invoke-virtual {v1, p1}, Lru/rci02/assistant/BackupZip$Reader_;->open(Ljava/lang/String;)Z
    :try_end_12
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_12} :catch_17

    move-result v1

    if-eqz v1, :cond_16

    const/4 v0, 0x1

    :cond_16
    :goto_16
    return v0

    :catch_17
    move-exception v1

    goto :goto_16
.end method

.method public backupPick(Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1070
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$8;

    invoke-direct {v1, p0, p1}, Lru/rci02/assistant/MainActivity$Bridge$8;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public backupRead(I)Ljava/lang/String;
    .registers 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1072
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$2800(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Reader_;

    move-result-object v0

    if-nez v0, :cond_b

    const-string v0, ""

    :goto_a
    return-object v0

    :cond_b
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$2800(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Reader_;

    move-result-object v0

    const/16 v1, 0x400

    const/high16 v2, 0x100000

    invoke-static {p1, v2}, Ljava/lang/Math;->min(II)I

    move-result v2

    invoke-static {v1, v2}, Ljava/lang/Math;->max(II)I

    move-result v1

    invoke-virtual {v0, v1}, Lru/rci02/assistant/BackupZip$Reader_;->read(I)Ljava/lang/String;
    :try_end_20
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_20} :catch_22

    move-result-object v0

    goto :goto_a

    :catch_22
    move-exception v0

    const-string v0, ""

    goto :goto_a
.end method

.method public backupSaveAs(Ljava/lang/String;Ljava/lang/String;)V
    .registers 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1068
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$7;

    invoke-direct {v1, p0, p1, p2}, Lru/rci02/assistant/MainActivity$Bridge$7;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public backupSaveDocuments(Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1067
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkSaveDocuments(Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, p1, p2}, Lru/rci02/assistant/MainActivity;->access$4600(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public backupText(Ljava/lang/String;)Ljava/lang/String;
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1073
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$2800(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Reader_;

    move-result-object v0

    if-nez v0, :cond_e

    const/4 v0, 0x0

    :goto_9
    if-nez v0, :cond_d

    const-string v0, ""

    :cond_d
    :goto_d
    return-object v0

    :cond_e
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->bkr:Lru/rci02/assistant/BackupZip$Reader_;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$2800(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/BackupZip$Reader_;

    move-result-object v0

    const/high16 v1, 0x100000

    invoke-virtual {v0, p1, v1}, Lru/rci02/assistant/BackupZip$Reader_;->text(Ljava/lang/String;I)Ljava/lang/String;
    :try_end_19
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_19} :catch_1b

    move-result-object v0

    goto :goto_9

    :catch_1b
    move-exception v0

    const-string v0, ""

    goto :goto_d
.end method

.method public backupWrite(Ljava/lang/String;)Ljava/lang/String;
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1065
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bkWrite(Ljava/lang/String;)Ljava/lang/String;
    invoke-static {v0, p1}, Lru/rci02/assistant/MainActivity;->access$4400(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public bgBegin(Ljava/lang/String;)V
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1300
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bgBegin(Ljava/lang/String;)V
    invoke-static {v0, p1}, Lru/rci02/assistant/MainActivity;->access$6100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)V

    return-void
.end method

.method public bgEnd()V
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1301
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bgEnd()V
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$6200(Lru/rci02/assistant/MainActivity;)V

    return-void
.end method

.method public bgRequestIgnoreBattery()Z
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1303
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bgRequestIgnoreBattery()Z
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$6400(Lru/rci02/assistant/MainActivity;)Z

    move-result v0

    return v0
.end method

.method public bgState()Ljava/lang/String;
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1302
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->bgState()Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$6300(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public cameraPick(Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1054
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$2;

    invoke-direct {v1, p0, p1}, Lru/rci02/assistant/MainActivity$Bridge$2;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public cameraShoot(Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1053
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$1;

    invoke-direct {v1, p0, p1}, Lru/rci02/assistant/MainActivity$Bridge$1;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public cancelReminder(I)V
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1309
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-static {v0, p1}, Lru/rci02/assistant/MtAlarm;->cancel(Landroid/content/Context;I)V

    return-void
.end method

.method public copyText(Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1255
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$12;

    invoke-direct {v1, p0, p1}, Lru/rci02/assistant/MainActivity$Bridge$12;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    .line 1259
    return-void
.end method

.method public deleteDoc(Ljava/lang/String;)V
    .registers 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1163
    if-eqz p1, :cond_a

    const-string v0, "[A-Za-z0-9]{6,40}"

    invoke-virtual {p1, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_b

    .line 1165
    :cond_a
    :goto_a
    return-void

    .line 1164
    :cond_b
    new-instance v0, Ljava/io/File;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v1}, Lru/rci02/assistant/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "docs"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-static {v0, p1}, Lru/rci02/assistant/DocProvider;->deleteAll(Ljava/io/File;Ljava/lang/String;)V

    goto :goto_a
.end method

.method public docExists(Ljava/lang/String;)Z
    .registers 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1168
    if-eqz p1, :cond_1f

    const-string v0, "[A-Za-z0-9]{6,40}"

    invoke-virtual {p1, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_1f

    new-instance v0, Ljava/io/File;

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v1}, Lru/rci02/assistant/MainActivity;->getFilesDir()Ljava/io/File;

    move-result-object v1

    const-string v2, "docs"

    invoke-direct {v0, v1, v2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-static {v0, p1}, Lru/rci02/assistant/DocProvider;->find(Ljava/io/File;Ljava/lang/String;)Ljava/io/File;

    move-result-object v0

    if-eqz v0, :cond_1f

    const/4 v0, 0x1

    :goto_1e
    return v0

    :cond_1f
    const/4 v0, 0x0

    goto :goto_1e
.end method

.method public exitApp()V
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1265
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$14;

    invoke-direct {v1, p0}, Lru/rci02/assistant/MainActivity$Bridge$14;-><init>(Lru/rci02/assistant/MainActivity$Bridge;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public forgetHost(Ljava/lang/String;)V
    .registers 6
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1294
    if-nez p1, :cond_3

    .line 1297
    :goto_2
    return-void

    .line 1295
    :cond_3
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->customHosts()Ljava/util/Set;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$6000(Lru/rci02/assistant/MainActivity;)Ljava/util/Set;

    move-result-object v0

    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v1

    invoke-interface {v0, v1}, Ljava/util/Set;->remove(Ljava/lang/Object;)Z

    .line 1296
    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v2, "rci02_prefs"

    const/4 v3, 0x0

    invoke-virtual {v1, v2, v3}, Lru/rci02/assistant/MainActivity;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v1

    invoke-interface {v1}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object v1

    const-string v2, "customHosts"

    invoke-interface {v1, v2, v0}, Landroid/content/SharedPreferences$Editor;->putStringSet(Ljava/lang/String;Ljava/util/Set;)Landroid/content/SharedPreferences$Editor;

    move-result-object v0

    invoke-interface {v0}, Landroid/content/SharedPreferences$Editor;->commit()Z

    goto :goto_2
.end method

.method public hostAllowed(Ljava/lang/String;)Z
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1272
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->hostAllowed(Ljava/lang/String;)Z
    invoke-static {v0, p1}, Lru/rci02/assistant/MainActivity;->access$3100(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Z

    move-result v0

    return v0
.end method

.method public http(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V
    .registers 14
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1172
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    move-object v1, p1

    move-object v2, p2

    move-object v3, p3

    move-object v4, p4

    move-object v5, p5

    move v6, p6

    # invokes: Lru/rci02/assistant/MainActivity;->httpCall(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V
    invoke-static/range {v0 .. v6}, Lru/rci02/assistant/MainActivity;->access$5500(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V

    .line 1173
    return-void
.end method

.method public httpCancel(Ljava/lang/String;)V
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1176
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->calls:Ljava/util/Map;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$3200(Lru/rci02/assistant/MainActivity;)Ljava/util/Map;

    move-result-object v0

    invoke-interface {v0, p1}, Ljava/util/Map;->remove(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/net/HttpURLConnection;

    .line 1177
    if-eqz v0, :cond_11

    invoke-virtual {v0}, Ljava/net/HttpURLConnection;->disconnect()V

    .line 1178
    :cond_11
    return-void
.end method

.method public importFolderFile(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 6
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1156
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->importFolderFile(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, p1, p2, p3, p4}, Lru/rci02/assistant/MainActivity;->access$5400(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public isDark()Z
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1268
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object v0

    iget v0, v0, Landroid/content/res/Configuration;->uiMode:I

    and-int/lit8 v0, v0, 0x30

    const/16 v1, 0x20

    if-ne v0, v1, :cond_14

    const/4 v0, 0x1

    :goto_13
    return v0

    :cond_14
    const/4 v0, 0x0

    goto :goto_13
.end method

.method public isInstalled(Ljava/lang/String;)Z
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1250
    if-eqz p1, :cond_12

    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v0

    if-lez v0, :cond_12

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->installed(Ljava/lang/String;)Z
    invoke-static {v0, p1}, Lru/rci02/assistant/MainActivity;->access$5000(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_12

    const/4 v0, 0x1

    :goto_11
    return v0

    :cond_12
    const/4 v0, 0x0

    goto :goto_11
.end method

.method public lastExit()Ljava/lang/String;
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1304
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->lastExit()Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$6500(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public notifyDone(Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1306
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->notifyDone(Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, p1, p2}, Lru/rci02/assistant/MainActivity;->access$6700(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public openAppSettings()Z
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1305
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->openAppSettings()Z
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$6600(Lru/rci02/assistant/MainActivity;)Z

    move-result v0

    return v0
.end method

.method public openExternal(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;)Ljava/lang/String;
    .registers 6
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1252
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->openExternal(Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;)Ljava/lang/String;
    invoke-static {v0, p1, p2, p3, p4}, Lru/rci02/assistant/MainActivity;->access$5800(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;ILjava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public openLink(Ljava/lang/String;)Z
    .registers 6
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    const/4 v0, 0x0

    .line 1202
    if-eqz p1, :cond_b

    :try_start_3
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v1

    const/16 v2, 0x7d0

    if-le v1, v2, :cond_c

    .line 1210
    :cond_b
    :goto_b
    return v0

    .line 1203
    :cond_c
    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2

    .line 1204
    invoke-virtual {v2}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v1

    if-nez v1, :cond_45

    const-string v1, ""

    .line 1205
    :goto_1c
    const-string v3, "http"

    invoke-virtual {v3, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-nez v3, :cond_2c

    const-string v3, "https"

    invoke-virtual {v3, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_b

    :cond_2c
    invoke-virtual {v2}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v1

    if-eqz v1, :cond_b

    .line 1206
    new-instance v1, Landroid/content/Intent;

    const-string v3, "android.intent.action.VIEW"

    invoke-direct {v1, v3, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    .line 1207
    const/high16 v2, 0x10000000

    invoke-virtual {v1, v2}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 1208
    iget-object v2, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v2, v1}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V

    .line 1209
    const/4 v0, 0x1

    goto :goto_b

    .line 1204
    :cond_45
    invoke-virtual {v2}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;
    :try_end_4c
    .catch Ljava/lang/Exception; {:try_start_3 .. :try_end_4c} :catch_4e

    move-result-object v1

    goto :goto_1c

    .line 1210
    :catch_4e
    move-exception v1

    goto :goto_b
.end method

.method public openUrl(Ljava/lang/String;)Z
    .registers 13
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    const/4 v1, 0x1

    const/4 v2, 0x0

    .line 1187
    :try_start_2
    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v5

    .line 1188
    invoke-virtual {v5}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v0

    if-nez v0, :cond_49

    const-string v0, ""

    move-object v4, v0

    .line 1190
    :goto_f
    const-string v0, "https"

    invoke-virtual {v5}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v0, v3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_53

    # getter for: Lru/rci02/assistant/MainActivity;->URL_DOMAINS:[Ljava/lang/String;
    invoke-static {}, Lru/rci02/assistant/MainActivity;->access$5700()[Ljava/lang/String;

    move-result-object v6

    array-length v7, v6

    move v3, v2

    move v0, v2

    :goto_22
    if-ge v3, v7, :cond_54

    aget-object v8, v6, v3

    invoke-virtual {v4, v8}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v9

    if-nez v9, :cond_45

    new-instance v9, Ljava/lang/StringBuilder;

    invoke-direct {v9}, Ljava/lang/StringBuilder;-><init>()V

    const-string v10, "."

    invoke-virtual {v9, v10}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v9

    invoke-virtual {v9, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v8

    invoke-virtual {v8}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v8

    invoke-virtual {v4, v8}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v8

    if-eqz v8, :cond_46

    :cond_45
    move v0, v1

    :cond_46
    add-int/lit8 v3, v3, 0x1

    goto :goto_22

    .line 1188
    :cond_49
    invoke-virtual {v5}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->toLowerCase()Ljava/lang/String;

    move-result-object v0

    move-object v4, v0

    goto :goto_f

    :cond_53
    move v0, v2

    .line 1191
    :cond_54
    if-nez v0, :cond_58

    move v1, v2

    .line 1196
    :goto_57
    return v1

    .line 1192
    :cond_58
    new-instance v0, Landroid/content/Intent;

    const-string v3, "android.intent.action.VIEW"

    invoke-direct {v0, v3, v5}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    .line 1193
    const/high16 v3, 0x10000000

    invoke-virtual {v0, v3}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    .line 1194
    iget-object v3, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v3, v0}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V
    :try_end_69
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_69} :catch_6a

    goto :goto_57

    .line 1196
    :catch_6a
    move-exception v0

    move v1, v2

    goto :goto_57
.end method

.method public pasteText()Ljava/lang/String;
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1148
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v1, "clipboard"

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/content/ClipboardManager;

    .line 1149
    if-nez v0, :cond_25

    const/4 v0, 0x0

    .line 1150
    :goto_d
    if-eqz v0, :cond_30

    invoke-virtual {v0}, Landroid/content/ClipData;->getItemCount()I

    move-result v1

    if-lez v1, :cond_30

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/content/ClipData;->getItemAt(I)Landroid/content/ClipData$Item;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0, v1}, Landroid/content/ClipData$Item;->coerceToText(Landroid/content/Context;)Ljava/lang/CharSequence;

    move-result-object v0

    if-nez v0, :cond_2a

    const-string v0, ""

    .line 1152
    :goto_24
    return-object v0

    .line 1149
    :cond_25
    invoke-virtual {v0}, Landroid/content/ClipboardManager;->getPrimaryClip()Landroid/content/ClipData;

    move-result-object v0

    goto :goto_d

    .line 1150
    :cond_2a
    invoke-interface {v0}, Ljava/lang/CharSequence;->toString()Ljava/lang/String;
    :try_end_2d
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_2d} :catch_2f

    move-result-object v0

    goto :goto_24

    .line 1151
    :catch_2f
    move-exception v0

    .line 1152
    :cond_30
    const-string v0, ""

    goto :goto_24
.end method

.method public pickFiles()V
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1059
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$5;

    invoke-direct {v1, p0}, Lru/rci02/assistant/MainActivity$Bridge$5;-><init>(Lru/rci02/assistant/MainActivity$Bridge;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public pickFolder()V
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1154
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$11;

    invoke-direct {v1, p0}, Lru/rci02/assistant/MainActivity$Bridge$11;-><init>(Lru/rci02/assistant/MainActivity$Bridge;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public pickText(Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1058
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$4;

    invoke-direct {v1, p0, p1}, Lru/rci02/assistant/MainActivity$Bridge$4;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public releaseFolder(Ljava/lang/String;)V
    .registers 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1159
    :try_start_0
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getContentResolver()Landroid/content/ContentResolver;

    move-result-object v0

    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v1

    const/4 v2, 0x1

    invoke-virtual {v0, v1, v2}, Landroid/content/ContentResolver;->releasePersistableUriPermission(Landroid/net/Uri;I)V
    :try_end_e
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_e} :catch_f

    .line 1160
    :goto_e
    return-void

    .line 1159
    :catch_f
    move-exception v0

    goto :goto_e
.end method

.method public saveFile(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 6
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1060
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->saveToDocuments(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, p1, p2, p3, p4}, Lru/rci02/assistant/MainActivity;->access$4000(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public saveFileAs(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V
    .registers 12
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1061
    iget-object v6, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v0, Lru/rci02/assistant/MainActivity$Bridge$6;

    move-object v1, p0

    move-object v2, p1

    move-object v3, p2

    move-object v4, p3

    move-object v5, p4

    invoke-direct/range {v0 .. v5}, Lru/rci02/assistant/MainActivity$Bridge$6;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v6, v0}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public scanFolder(Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1155
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->scanFolder(Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, p1, p2}, Lru/rci02/assistant/MainActivity;->access$5300(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public scheduleReminder(IDLjava/lang/String;Ljava/lang/String;)V
    .registers 12
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1308
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    double-to-long v2, p2

    move v1, p1

    move-object v4, p4

    move-object v5, p5

    invoke-static/range {v0 .. v5}, Lru/rci02/assistant/MtAlarm;->set(Landroid/content/Context;IJLjava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public secureDelete(Ljava/lang/String;)V
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1182
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->secure:Lru/rci02/assistant/SecureStore;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$5600(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/SecureStore;

    move-result-object v0

    invoke-virtual {v0, p1}, Lru/rci02/assistant/SecureStore;->delete(Ljava/lang/String;)V

    return-void
.end method

.method public secureGet(Ljava/lang/String;)Ljava/lang/String;
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1181
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->secure:Lru/rci02/assistant/SecureStore;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$5600(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/SecureStore;

    move-result-object v0

    invoke-virtual {v0, p1}, Lru/rci02/assistant/SecureStore;->get(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public secureSet(Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1180
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->secure:Lru/rci02/assistant/SecureStore;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$5600(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/SecureStore;

    move-result-object v0

    invoke-virtual {v0, p1, p2}, Lru/rci02/assistant/SecureStore;->set(Ljava/lang/String;Ljava/lang/String;)Z

    return-void
.end method

.method public setSelectionMenu(Z)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1214
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$200(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/MainActivity$SelWebView;

    move-result-object v0

    if-eqz v0, :cond_13

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->web:Lru/rci02/assistant/MainActivity$SelWebView;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$200(Lru/rci02/assistant/MainActivity;)Lru/rci02/assistant/MainActivity$SelWebView;

    move-result-object v1

    if-nez p1, :cond_14

    const/4 v0, 0x1

    :goto_11
    iput-boolean v0, v1, Lru/rci02/assistant/MainActivity$SelWebView;->hideSystemMenu:Z

    :cond_13
    return-void

    :cond_14
    const/4 v0, 0x0

    goto :goto_11
.end method

.method public shareToApp(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .registers 11
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    const/4 v1, 0x1

    const/4 v7, 0x0

    .line 1078
    new-array v4, v1, [Ljava/lang/String;

    const-string v0, "fail"

    aput-object v0, v4, v7

    .line 1079
    new-instance v5, Ljava/util/concurrent/CountDownLatch;

    invoke-direct {v5, v1}, Ljava/util/concurrent/CountDownLatch;-><init>(I)V

    .line 1080
    iget-object v6, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v0, Lru/rci02/assistant/MainActivity$Bridge$9;

    move-object v1, p0

    move-object v2, p1

    move-object v3, p2

    invoke-direct/range {v0 .. v5}, Lru/rci02/assistant/MainActivity$Bridge$9;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;Ljava/util/concurrent/CountDownLatch;)V

    invoke-virtual {v6, v0}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    .line 1102
    const-wide/16 v0, 0x4

    :try_start_1c
    sget-object v2, Ljava/util/concurrent/TimeUnit;->SECONDS:Ljava/util/concurrent/TimeUnit;

    invoke-virtual {v5, v0, v1, v2}, Ljava/util/concurrent/CountDownLatch;->await(JLjava/util/concurrent/TimeUnit;)Z
    :try_end_21
    .catch Ljava/lang/InterruptedException; {:try_start_1c .. :try_end_21} :catch_24

    .line 1103
    :goto_21
    aget-object v0, v4, v7

    return-object v0

    .line 1102
    :catch_24
    move-exception v0

    goto :goto_21
.end method

.method public shareToAppImages(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .registers 14
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    const/4 v9, 0x1

    const/4 v7, 0x0

    .line 1107
    new-instance v3, Ljava/util/ArrayList;

    invoke-direct {v3}, Ljava/util/ArrayList;-><init>()V

    .line 1109
    :try_start_7
    new-instance v1, Lorg/json/JSONArray;

    if-nez p3, :cond_d

    const-string p3, "[]"

    :cond_d
    invoke-direct {v1, p3}, Lorg/json/JSONArray;-><init>(Ljava/lang/String;)V

    .line 1110
    new-instance v2, Ljava/io/File;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getCacheDir()Ljava/io/File;

    move-result-object v0

    const-string v4, "share"

    invoke-direct {v2, v0, v4}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    invoke-virtual {v2}, Ljava/io/File;->mkdirs()Z

    .line 1111
    invoke-virtual {v2}, Ljava/io/File;->listFiles()[Ljava/io/File;

    move-result-object v4

    if-eqz v4, :cond_32

    array-length v5, v4

    move v0, v7

    :goto_28
    if-ge v0, v5, :cond_32

    aget-object v6, v4, v0

    invoke-virtual {v6}, Ljava/io/File;->delete()Z

    add-int/lit8 v0, v0, 0x1

    goto :goto_28

    :cond_32
    move v0, v7

    .line 1112
    :goto_33
    invoke-virtual {v1}, Lorg/json/JSONArray;->length()I

    move-result v4

    if-ge v0, v4, :cond_b4

    const/16 v4, 0x8

    if-ge v0, v4, :cond_b4

    .line 1113
    invoke-virtual {v1, v0}, Lorg/json/JSONArray;->getString(I)Ljava/lang/String;

    move-result-object v4

    const/4 v5, 0x0

    invoke-static {v4, v5}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B

    move-result-object v4

    .line 1114
    new-instance v5, Ljava/io/File;

    new-instance v6, Ljava/lang/StringBuilder;

    invoke-direct {v6}, Ljava/lang/StringBuilder;-><init>()V

    const-string v8, "p"

    invoke-virtual {v6, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    add-int/lit8 v8, v0, 0x1

    invoke-virtual {v6, v8}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v6

    const-string v8, ".jpg"

    invoke-virtual {v6, v8}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v6

    invoke-virtual {v6}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v6

    invoke-direct {v5, v2, v6}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 1115
    new-instance v6, Ljava/io/FileOutputStream;

    invoke-direct {v6, v5}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_6b
    .catch Ljava/lang/Throwable; {:try_start_7 .. :try_end_6b} :catch_9b

    :try_start_6b
    invoke-virtual {v6, v4}, Ljava/io/FileOutputStream;->write([B)V
    :try_end_6e
    .catchall {:try_start_6b .. :try_end_6e} :catchall_96

    :try_start_6e
    invoke-virtual {v6}, Ljava/io/FileOutputStream;->close()V

    .line 1116
    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    const-string v5, "content://ru.rci02.assistant.docs/s/p"

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    add-int/lit8 v5, v0, 0x1

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    move-result-object v4

    const-string v5, ".jpg"

    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v4

    invoke-virtual {v3, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 1112
    add-int/lit8 v0, v0, 0x1

    goto :goto_33

    .line 1115
    :catchall_96
    move-exception v0

    invoke-virtual {v6}, Ljava/io/FileOutputStream;->close()V

    throw v0
    :try_end_9b
    .catch Ljava/lang/Throwable; {:try_start_6e .. :try_end_9b} :catch_9b

    .line 1118
    :catch_9b
    move-exception v0

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    const-string v2, "fail:"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v1

    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    .line 1143
    :goto_b3
    return-object v0

    .line 1119
    :cond_b4
    invoke-virtual {v3}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_bd

    const-string v0, "fail:\u043d\u0435\u0442 \u043a\u0430\u0440\u0442\u0438\u043d\u043e\u043a"

    goto :goto_b3

    .line 1120
    :cond_bd
    new-array v5, v9, [Ljava/lang/String;

    const-string v0, "fail"

    aput-object v0, v5, v7

    .line 1121
    new-instance v6, Ljava/util/concurrent/CountDownLatch;

    invoke-direct {v6, v9}, Ljava/util/concurrent/CountDownLatch;-><init>(I)V

    .line 1122
    iget-object v8, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v0, Lru/rci02/assistant/MainActivity$Bridge$10;

    move-object v1, p0

    move-object v2, p1

    move-object v4, p2

    invoke-direct/range {v0 .. v6}, Lru/rci02/assistant/MainActivity$Bridge$10;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/util/ArrayList;Ljava/lang/String;[Ljava/lang/String;Ljava/util/concurrent/CountDownLatch;)V

    invoke-virtual {v8, v0}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    .line 1142
    const-wide/16 v0, 0x4

    :try_start_d7
    sget-object v2, Ljava/util/concurrent/TimeUnit;->SECONDS:Ljava/util/concurrent/TimeUnit;

    invoke-virtual {v6, v0, v1, v2}, Ljava/util/concurrent/CountDownLatch;->await(JLjava/util/concurrent/TimeUnit;)Z
    :try_end_dc
    .catch Ljava/lang/InterruptedException; {:try_start_d7 .. :try_end_dc} :catch_df

    .line 1143
    :goto_dc
    aget-object v0, v5, v7

    goto :goto_b3

    .line 1142
    :catch_df
    move-exception v0

    goto :goto_dc
.end method

.method public speechStart(Ljava/lang/String;Ljava/lang/String;)V
    .registers 5
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1055
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$3;

    invoke-direct {v1, p0, p1, p2}, Lru/rci02/assistant/MainActivity$Bridge$3;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    return-void
.end method

.method public takeShared()Ljava/lang/String;
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1145
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # getter for: Lru/rci02/assistant/MainActivity;->sharedText:Ljava/lang/String;
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$5100(Lru/rci02/assistant/MainActivity;)Ljava/lang/String;

    move-result-object v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v2, ""

    # setter for: Lru/rci02/assistant/MainActivity;->sharedText:Ljava/lang/String;
    invoke-static {v1, v2}, Lru/rci02/assistant/MainActivity;->access$5102(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Ljava/lang/String;

    if-nez v0, :cond_11

    const-string v0, ""

    :cond_11
    return-object v0
.end method

.method public toast(Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1262
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    new-instance v1, Lru/rci02/assistant/MainActivity$Bridge$13;

    invoke-direct {v1, p0, p1}, Lru/rci02/assistant/MainActivity$Bridge$13;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;)V

    invoke-virtual {v0, v1}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    .line 1263
    return-void
.end method

.method public translate(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .registers 8
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    const/16 v2, 0x1388

    .line 1218
    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1}, Lorg/json/JSONObject;-><init>()V

    .line 1220
    if-eqz p1, :cond_13

    :try_start_9
    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->length()I

    move-result v0

    if-nez v0, :cond_25

    :cond_13
    const-string v0, "ok"

    const/4 v2, 0x0

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "note"

    const-string v2, "\u041d\u0435\u0442 \u0442\u0435\u043a\u0441\u0442\u0430"

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v1}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    .line 1247
    :goto_24
    return-object v0

    .line 1221
    :cond_25
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v0

    if-le v0, v2, :cond_32

    const/4 v0, 0x0

    const/16 v2, 0x1388

    invoke-virtual {p1, v0, v2}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p1

    .line 1222
    :cond_32
    if-eqz p2, :cond_3c

    const-string v0, "[A-Za-z0-9_.]{3,100}"

    invoke-virtual {p2, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_3e

    :cond_3c
    const-string p2, "com.deepl.mobiletranslator"

    .line 1223
    :cond_3e
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->installed(Ljava/lang/String;)Z
    invoke-static {v0, p2}, Lru/rci02/assistant/MainActivity;->access$5000(Lru/rci02/assistant/MainActivity;Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_6f

    const-string v0, "ok"

    const/4 v2, 0x0

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "note"

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    const-string v3, "\u041f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u0435 DeepL ("

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    const-string v3, ") \u043d\u0435 \u0443\u0441\u0442\u0430\u043d\u043e\u0432\u043b\u0435\u043d\u043e"

    invoke-virtual {v2, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v2

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v1}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    goto :goto_24

    .line 1224
    :cond_6f
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getPackageManager()Landroid/content/pm/PackageManager;

    move-result-object v0

    .line 1225
    new-instance v2, Landroid/content/Intent;

    const-string v3, "android.intent.action.PROCESS_TEXT"

    invoke-direct {v2, v3}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 1226
    const-string v3, "text/plain"

    invoke-virtual {v2, v3}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 1227
    const-string v3, "android.intent.extra.PROCESS_TEXT"

    invoke-virtual {v2, v3, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 1228
    const-string v3, "android.intent.extra.PROCESS_TEXT_READONLY"

    const/4 v4, 0x1

    invoke-virtual {v2, v3, v4}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    .line 1229
    invoke-virtual {v2, p2}, Landroid/content/Intent;->setPackage(Ljava/lang/String;)Landroid/content/Intent;

    .line 1230
    invoke-virtual {v2, v0}, Landroid/content/Intent;->resolveActivity(Landroid/content/pm/PackageManager;)Landroid/content/ComponentName;

    move-result-object v3

    if-eqz v3, :cond_b2

    const/high16 v0, 0x10000000

    invoke-virtual {v2, v0}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0, v2}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V

    const-string v0, "ok"

    const/4 v2, 0x1

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "note"

    const-string v2, "\u0422\u0435\u043a\u0441\u0442 \u043f\u0435\u0440\u0435\u0434\u0430\u043d \u0432 DeepL"

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v1}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    goto/16 :goto_24

    .line 1231
    :cond_b2
    new-instance v2, Landroid/content/Intent;

    const-string v3, "android.intent.action.SEND"

    invoke-direct {v2, v3}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 1232
    const-string v3, "text/plain"

    invoke-virtual {v2, v3}, Landroid/content/Intent;->setType(Ljava/lang/String;)Landroid/content/Intent;

    .line 1233
    const-string v3, "android.intent.extra.TEXT"

    invoke-virtual {v2, v3, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 1234
    invoke-virtual {v2, p2}, Landroid/content/Intent;->setPackage(Ljava/lang/String;)Landroid/content/Intent;

    .line 1235
    invoke-virtual {v2, v0}, Landroid/content/Intent;->resolveActivity(Landroid/content/pm/PackageManager;)Landroid/content/ComponentName;

    move-result-object v3

    if-eqz v3, :cond_e9

    const/high16 v0, 0x10000000

    invoke-virtual {v2, v0}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0, v2}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V

    const-string v0, "ok"

    const/4 v2, 0x1

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "note"

    const-string v2, "\u0422\u0435\u043a\u0441\u0442 \u043f\u0435\u0440\u0435\u0434\u0430\u043d \u0432 DeepL"

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v1}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    goto/16 :goto_24

    .line 1236
    :cond_e9
    invoke-virtual {v0, p2}, Landroid/content/pm/PackageManager;->getLaunchIntentForPackage(Ljava/lang/String;)Landroid/content/Intent;

    move-result-object v2

    .line 1237
    if-eqz v2, :cond_121

    .line 1238
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    const-string v3, "clipboard"

    invoke-virtual {v0, v3}, Lru/rci02/assistant/MainActivity;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/content/ClipboardManager;

    .line 1239
    if-eqz v0, :cond_104

    const-string v3, "RCi02"

    invoke-static {v3, p1}, Landroid/content/ClipData;->newPlainText(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Landroid/content/ClipData;

    move-result-object v3

    invoke-virtual {v0, v3}, Landroid/content/ClipboardManager;->setPrimaryClip(Landroid/content/ClipData;)V

    .line 1240
    :cond_104
    const/high16 v0, 0x10000000

    invoke-virtual {v2, v0}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    invoke-virtual {v0, v2}, Lru/rci02/assistant/MainActivity;->startActivity(Landroid/content/Intent;)V

    .line 1241
    const-string v0, "ok"

    const/4 v2, 0x1

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "note"

    const-string v2, "DeepL \u043e\u0442\u043a\u0440\u044b\u0442, \u0442\u0435\u043a\u0441\u0442 \u0441\u043a\u043e\u043f\u0438\u0440\u043e\u0432\u0430\u043d \u2014 \u0432\u0441\u0442\u0430\u0432\u044c\u0442\u0435 \u0435\u0433\u043e"

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    invoke-virtual {v1}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    goto/16 :goto_24

    .line 1243
    :cond_121
    const-string v0, "ok"

    const/4 v2, 0x0

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "note"

    const-string v2, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043e\u0442\u043a\u0440\u044b\u0442\u044c DeepL"

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_12e
    .catch Ljava/lang/Exception; {:try_start_9 .. :try_end_12e} :catch_134

    .line 1247
    :goto_12e
    invoke-virtual {v1}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    goto/16 :goto_24

    .line 1244
    :catch_134
    move-exception v0

    .line 1245
    :try_start_135
    const-string v0, "ok"

    const/4 v2, 0x0

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v0, "note"

    const-string v2, "\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u043f\u0435\u0440\u0435\u0434\u0430\u0442\u044c \u0442\u0435\u043a\u0441\u0442 \u0432 DeepL"

    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;
    :try_end_142
    .catch Ljava/lang/Exception; {:try_start_135 .. :try_end_142} :catch_143

    goto :goto_12e

    :catch_143
    move-exception v0

    goto :goto_12e
.end method

.method public ttsSpeak(Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1056
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->ttsSpeak(Ljava/lang/String;Ljava/lang/String;)V
    invoke-static {v0, p1, p2}, Lru/rci02/assistant/MainActivity;->access$3600(Lru/rci02/assistant/MainActivity;Ljava/lang/String;Ljava/lang/String;)V

    return-void
.end method

.method public ttsStop()V
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1057
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;

    # invokes: Lru/rci02/assistant/MainActivity;->ttsStop()V
    invoke-static {v0}, Lru/rci02/assistant/MainActivity;->access$3700(Lru/rci02/assistant/MainActivity;)V

    return-void
.end method

.method public version()Ljava/lang/String;
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    .prologue
    .line 1311
    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    const-string v1, "1.28.1 (Android "

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    sget-object v1, Landroid/os/Build$VERSION;->RELEASE:Ljava/lang/String;

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    const-string v1, ")"

    invoke-virtual {v0, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    return-object v0
.end method

.method public shareFile(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .registers 16
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation

    :try_start_0
    if-eqz p2, :bad
    const-string v0, "[^/\\\\]{1,90}\\.(pdf|html|txt|zip)"
    invoke-virtual {p2, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z
    move-result v0
    if-eqz v0, :bad

    new-instance v2, Ljava/io/File;
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;
    invoke-virtual {v0}, Lru/rci02/assistant/MainActivity;->getCacheDir()Ljava/io/File;
    move-result-object v0
    const-string v1, "share"
    invoke-direct {v2, v0, v1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V
    invoke-virtual {v2}, Ljava/io/File;->mkdirs()Z

    invoke-virtual {v2}, Ljava/io/File;->listFiles()[Ljava/io/File;
    move-result-object v4
    if-eqz v4, :cleaned
    array-length v5, v4
    const/4 v0, 0x0
    :loop
    if-ge v0, v5, :cleaned
    aget-object v6, v4, v0
    invoke-virtual {v6}, Ljava/io/File;->delete()Z
    add-int/lit8 v0, v0, 0x1
    goto :loop
    :cleaned

    const/4 v0, 0x0
    invoke-static {p4, v0}, Landroid/util/Base64;->decode(Ljava/lang/String;I)[B
    move-result-object v4
    new-instance v5, Ljava/io/File;
    invoke-direct {v5, v2, p2}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V
    new-instance v6, Ljava/io/FileOutputStream;
    invoke-direct {v6, v5}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    invoke-virtual {v6, v4}, Ljava/io/FileOutputStream;->write([B)V
    invoke-virtual {v6}, Ljava/io/FileOutputStream;->close()V

    new-instance v6, Ljava/util/ArrayList;
    invoke-direct {v6}, Ljava/util/ArrayList;-><init>()V
    new-instance v4, Ljava/lang/StringBuilder;
    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V
    const-string v5, "content://ru.rci02.assistant.docs/s/"
    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-static {p2}, Landroid/net/Uri;->encode(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v5
    invoke-virtual {v4, v5}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v4
    invoke-static {v4}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;
    move-result-object v4
    invoke-virtual {v6, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    const/4 v0, 0x1
    new-array v8, v0, [Ljava/lang/String;
    const/4 v1, 0x0
    const-string v2, "fail"
    aput-object v2, v8, v1
    new-instance v9, Ljava/util/concurrent/CountDownLatch;
    invoke-direct {v9, v0}, Ljava/util/concurrent/CountDownLatch;-><init>(I)V

    new-instance v3, Lru/rci02/assistant/MainActivity$Bridge$16;
    move-object v4, p0
    move-object v5, p1
    move-object v7, p5
    invoke-direct/range {v3 .. v9}, Lru/rci02/assistant/MainActivity$Bridge$16;-><init>(Lru/rci02/assistant/MainActivity$Bridge;Ljava/lang/String;Ljava/util/ArrayList;Ljava/lang/String;[Ljava/lang/String;Ljava/util/concurrent/CountDownLatch;)V
    iput-object p3, v3, Lru/rci02/assistant/MainActivity$Bridge$16;->mime:Ljava/lang/String;

    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;
    invoke-virtual {v0, v3}, Lru/rci02/assistant/MainActivity;->runOnUiThread(Ljava/lang/Runnable;)V

    const-wide/16 v0, 0x4
    sget-object v2, Ljava/util/concurrent/TimeUnit;->SECONDS:Ljava/util/concurrent/TimeUnit;
    invoke-virtual {v9, v0, v1, v2}, Ljava/util/concurrent/CountDownLatch;->await(JLjava/util/concurrent/TimeUnit;)Z
    const/4 v0, 0x0
    aget-object v0, v8, v0
    :try_end_0
    .catch Ljava/lang/Throwable; {:try_start_0 .. :try_end_0} :catch_0
    return-object v0

    :bad
    const-string v0, "fail:name"
    return-object v0

    :catch_0
    move-exception v0
    new-instance v1, Ljava/lang/StringBuilder;
    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V
    const-string v2, "fail:"
    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v0}, Ljava/lang/Throwable;->getMessage()Ljava/lang/String;
    move-result-object v0
    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;
    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;
    move-result-object v0
    return-object v0
.end method

# 1.63.0: автовставка вопроса в приложение Claude (служба «Спецвозможности» PasteService)
.method public pasteArm(Ljava/lang/String;)V
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;
    invoke-static {v0, p1}, Lru/rci02/assistant/PasteHelper;->arm(Landroid/content/Context;Ljava/lang/String;)V
    return-void
.end method

.method public pasteState()Ljava/lang/String;
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;
    invoke-static {v0}, Lru/rci02/assistant/PasteHelper;->state(Landroid/content/Context;)Ljava/lang/String;
    move-result-object v0
    return-object v0
.end method

.method public a11ySettings()Z
    .registers 2
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;
    invoke-static {v0}, Lru/rci02/assistant/PasteHelper;->openSettings(Landroid/app/Activity;)Z
    move-result v0
    return v0
.end method

# 1.63.1: вставка с названием проекта; запуск приложения Claude без ссылки
.method public pasteArm2(Ljava/lang/String;Ljava/lang/String;)V
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;
    invoke-static {v0, p1, p2}, Lru/rci02/assistant/PasteHelper;->arm2(Landroid/content/Context;Ljava/lang/String;Ljava/lang/String;)V
    return-void
.end method

.method public launchApp(Ljava/lang/String;)Z
    .registers 3
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;
    invoke-static {v0, p1}, Lru/rci02/assistant/PasteHelper;->launch(Landroid/app/Activity;Ljava/lang/String;)Z
    move-result v0
    return v0
.end method

# 1.64.0: печать через системную службу Android
.method public printDoc(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;
    invoke-static {v0, p1, p2}, Lru/rci02/assistant/PrintHelper;->printDoc(Landroid/app/Activity;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    move-result-object v0
    return-object v0
.end method

.method public printPdf(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    .registers 4
    .annotation runtime Landroid/webkit/JavascriptInterface;
    .end annotation
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$Bridge;->this$0:Lru/rci02/assistant/MainActivity;
    invoke-static {v0, p1, p2}, Lru/rci02/assistant/PrintHelper;->printPdf(Landroid/app/Activity;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;
    move-result-object v0
    return-object v0
.end method
